-- Flight seat bookings: the passengers' passport details for seats sold from
-- flight_fares, and the ticket each traveller gets once the team confirms
-- payment.
--
-- Flow: a visitor picks a flight and sends passenger details (status
-- 'requested', no seats taken yet). The team collects payment offline and
-- marks the booking paid in admin (status 'confirmed', seats come off the
-- fare). The ticket page then shows the airline PNR; e-ticket numbers are
-- added per passenger when the airline issues them.
--
-- Privacy: passport details and PNRs are team-only. Visitors have no access
-- to these tables at all. They can only
--   * create a booking through create_flight_booking(), and
--   * read their own ticket through get_flight_ticket(<private token>), which
--     never returns passport numbers, dates of birth or contact details, and
--     returns the PNR and ticket numbers only once payment is confirmed.
--
-- Safe to run more than once.

create table if not exists public.flight_bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique check (reference ~ '^TM[A-Z0-9]{6}$'),
  ticket_token text not null unique check (ticket_token ~ '^[A-Za-z0-9_-]{32,64}$'),
  status text not null default 'requested'
    check (status in ('requested', 'confirmed', 'cancelled')),
  outbound_fare_id uuid not null references public.flight_fares (id) on delete restrict,
  return_fare_id uuid references public.flight_fares (id) on delete restrict,
  -- Per-person fares at the moment of booking, so later fare edits don't
  -- change what the traveller was quoted.
  outbound_fare_inr integer not null check (outbound_fare_inr > 0),
  return_fare_inr integer check (return_fare_inr > 0),
  adults smallint not null check (adults between 1 and 9),
  children smallint not null default 0 check (children between 0 and 8),
  total_inr integer not null check (total_inr > 0),
  contact_email text not null
    check (length(contact_email) <= 200 and contact_email ~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$'),
  contact_phone text not null check (contact_phone ~ '^\+?[0-9]{8,15}$'),
  amount_paid_inr integer check (amount_paid_inr > 0),
  payment_method text not null default '' check (length(payment_method) <= 40),
  payment_reference text not null default '' check (length(payment_reference) <= 80),
  team_notes text not null default '' check (length(team_notes) <= 2000),
  paid_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (adults + children <= 9),
  check ((return_fare_id is null) = (return_fare_inr is null)),
  check (return_fare_id is distinct from outbound_fare_id)
);

create index if not exists flight_bookings_status_created_idx
  on public.flight_bookings (status, created_at desc);

create table if not exists public.flight_booking_passengers (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid not null references public.flight_bookings (id) on delete cascade,
  position smallint not null check (position between 1 and 9),
  pax_type text not null check (pax_type in ('adult', 'child')),
  title text not null check (title in ('Mr', 'Mrs', 'Ms', 'Mstr', 'Miss')),
  -- Upper case, letters and single spaces only: what airline systems accept.
  first_name text not null check (length(first_name) <= 40 and first_name ~ '^[A-Z]+( [A-Z]+)*$'),
  last_name text not null check (length(last_name) <= 40 and last_name ~ '^[A-Z]+( [A-Z]+)*$'),
  date_of_birth date not null,
  nationality text not null check (nationality ~ '^[A-Z]{2}$'),
  passport_number text not null check (passport_number ~ '^[A-Z0-9]{6,12}$'),
  passport_issue_date date not null,
  passport_expiry_date date not null,
  -- One e-ticket number per flight of the booking (outbound, return); '' until issued.
  ticket_numbers text[] not null default '{}'
    check (
      cardinality(ticket_numbers) <= 2
      and array_to_string(ticket_numbers, ',', '') ~ '^[0-9A-Z-]{0,20}(,[0-9A-Z-]{0,20})?$'
    ),
  created_at timestamptz not null default now(),
  unique (booking_id, position),
  check ((pax_type = 'adult') = (title in ('Mr', 'Mrs', 'Ms'))),
  check (passport_issue_date >= date_of_birth),
  check (passport_expiry_date > passport_issue_date)
);

alter table public.flight_bookings enable row level security;
alter table public.flight_booking_passengers enable row level security;

-- Signed-in admins: everything.
drop policy if exists "Admins manage flight bookings" on public.flight_bookings;
create policy "Admins manage flight bookings"
  on public.flight_bookings for all
  to authenticated
  using (true)
  with check (true);

drop policy if exists "Admins manage flight booking passengers" on public.flight_booking_passengers;
create policy "Admins manage flight booking passengers"
  on public.flight_booking_passengers for all
  to authenticated
  using (true)
  with check (true);

-- Visitors: no direct access to either table (only the functions below).
revoke all on public.flight_bookings from anon;
revoke all on public.flight_booking_passengers from anon;

-- ---------------------------------------------------------------------------
-- Visitor: send a booking request. Checks the fares and seats itself and
-- prices the booking from the fare rows, so a hand-made API call can't book
-- a hidden or sold-out flight or set its own price. Seats are only taken off
-- the fare when the team confirms payment.
-- ---------------------------------------------------------------------------
create or replace function public.create_flight_booking(
  p_reference text,
  p_ticket_token text,
  p_outbound_fare_id uuid,
  p_return_fare_id uuid,
  p_adults integer,
  p_children integer,
  p_contact_email text,
  p_contact_phone text,
  p_passengers jsonb
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  seats_needed integer := coalesce(p_adults, 0) + coalesce(p_children, 0);
  today date := (now() at time zone 'Asia/Kolkata')::date;
  outbound public.flight_fares%rowtype;
  inbound public.flight_fares%rowtype;
  new_booking_id uuid;
begin
  if p_adults is null or p_children is null or p_adults < 1 or p_children < 0 or seats_needed > 9 then
    raise exception 'invalid_travellers';
  end if;
  if jsonb_typeof(p_passengers) is distinct from 'array'
     or jsonb_array_length(p_passengers) <> seats_needed then
    raise exception 'invalid_passengers';
  end if;

  -- Light spam guard: the form is open to anyone.
  if (
    select count(*) from public.flight_bookings b
    where b.created_at > now() - interval '1 hour'
      and (b.contact_email = lower(p_contact_email) or b.contact_phone = p_contact_phone)
  ) >= 5 then
    raise exception 'too_many_requests';
  end if;

  select * into outbound from public.flight_fares f where f.id = p_outbound_fare_id;
  if not found or not outbound.active or outbound.depart_date < today then
    raise exception 'fare_unavailable';
  end if;
  if outbound.seats_available < seats_needed then
    raise exception 'not_enough_seats';
  end if;

  if p_return_fare_id is not null then
    select * into inbound from public.flight_fares f where f.id = p_return_fare_id;
    if not found or not inbound.active or inbound.depart_date < outbound.depart_date then
      raise exception 'fare_unavailable';
    end if;
    if inbound.seats_available < seats_needed then
      raise exception 'not_enough_seats';
    end if;
  end if;

  insert into public.flight_bookings (
    reference, ticket_token, outbound_fare_id, return_fare_id,
    outbound_fare_inr, return_fare_inr, adults, children, total_inr,
    contact_email, contact_phone
  ) values (
    p_reference, p_ticket_token, outbound.id, inbound.id,
    outbound.fare_inr, inbound.fare_inr, p_adults, p_children,
    (outbound.fare_inr + coalesce(inbound.fare_inr, 0)) * seats_needed,
    lower(p_contact_email), p_contact_phone
  )
  returning id into new_booking_id;

  insert into public.flight_booking_passengers (
    booking_id, position, pax_type, title, first_name, last_name, date_of_birth,
    nationality, passport_number, passport_issue_date, passport_expiry_date
  )
  select
    new_booking_id, p.n::smallint, p.pax_type, p.title, p.first_name, p.last_name, p.date_of_birth,
    p.nationality, p.passport_number, p.passport_issue_date, p.passport_expiry_date
  from rows from (
    jsonb_to_recordset(p_passengers) as (
      pax_type text, title text, first_name text, last_name text, date_of_birth date,
      nationality text, passport_number text, passport_issue_date date, passport_expiry_date date
    )
  ) with ordinality as p (
    pax_type, title, first_name, last_name, date_of_birth,
    nationality, passport_number, passport_issue_date, passport_expiry_date, n
  );

  if (
    select count(*) from public.flight_booking_passengers p
    where p.booking_id = new_booking_id and p.pax_type = 'adult'
  ) <> p_adults
  or exists (
    select 1 from public.flight_booking_passengers p
    where p.booking_id = new_booking_id and p.date_of_birth >= today
  ) then
    raise exception 'invalid_passengers';
  end if;
end;
$$;

revoke all on function public.create_flight_booking(text, text, uuid, uuid, integer, integer, text, text, jsonb) from public;
grant execute on function public.create_flight_booking(text, text, uuid, uuid, integer, integer, text, text, jsonb) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Visitor: read one ticket by its private token (a long random string only
-- the traveller's link carries). No passport details or contact details; the
-- PNR and ticket numbers only once payment is confirmed.
-- ---------------------------------------------------------------------------
create or replace function public.get_flight_ticket(p_ticket_token text)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'reference', b.reference,
    'status', b.status,
    'adults', b.adults,
    'children', b.children,
    'outbound_fare_inr', b.outbound_fare_inr,
    'return_fare_inr', b.return_fare_inr,
    'total_inr', b.total_inr,
    'amount_paid_inr', b.amount_paid_inr,
    'phone_last_digits', right(b.contact_phone, 4),
    'created_at', b.created_at,
    'paid_at', b.paid_at,
    'legs', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'airline_name', f.airline_name,
        'airline_code', f.airline_code,
        'flight_number', f.flight_number,
        'origin_code', f.origin_code,
        'origin_city', f.origin_city,
        'destination_code', f.destination_code,
        'destination_city', f.destination_city,
        'depart_date', f.depart_date,
        'depart_time', f.depart_time,
        'arrive_time', f.arrive_time,
        'arrive_day_offset', f.arrive_day_offset,
        'duration_minutes', f.duration_minutes,
        'stops', f.stops,
        'via', f.via,
        'cabin', f.cabin,
        'refundable', f.refundable,
        'baggage', f.baggage,
        'pnr', case when b.status = 'confirmed' then f.pnr else '' end
      ) order by l.n), '[]'::jsonb)
      from (values (1, b.outbound_fare_id), (2, b.return_fare_id)) as l (n, fare_id)
      join public.flight_fares f on f.id = l.fare_id
    ),
    'passengers', (
      select coalesce(jsonb_agg(jsonb_build_object(
        'title', p.title,
        'first_name', p.first_name,
        'last_name', p.last_name,
        'pax_type', p.pax_type,
        'ticket_numbers', case when b.status = 'confirmed' then to_jsonb(p.ticket_numbers) else '[]'::jsonb end
      ) order by p.position), '[]'::jsonb)
      from public.flight_booking_passengers p
      where p.booking_id = b.id
    )
  )
  from public.flight_bookings b
  where length(p_ticket_token) >= 32
    and b.ticket_token = p_ticket_token;
$$;

revoke all on function public.get_flight_ticket(text) from public;
grant execute on function public.get_flight_ticket(text) to anon, authenticated;

-- ---------------------------------------------------------------------------
-- Admin: payment received. Takes the seats off the fare(s) and confirms the
-- booking in one go; refuses if a flight no longer has enough seats.
-- ---------------------------------------------------------------------------
create or replace function public.confirm_flight_booking(
  p_booking_id uuid,
  p_amount_paid_inr integer,
  p_payment_method text,
  p_payment_reference text
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  b public.flight_bookings%rowtype;
  seats integer;
begin
  select * into b from public.flight_bookings where id = p_booking_id for update;
  if not found then
    raise exception 'booking_not_found';
  end if;
  if b.status <> 'requested' then
    raise exception 'booking_not_open';
  end if;
  seats := b.adults + b.children;

  update public.flight_fares
    set seats_available = seats_available - seats, updated_at = now()
    where id = b.outbound_fare_id and seats_available >= seats;
  if not found then
    raise exception 'not_enough_seats_outbound';
  end if;

  if b.return_fare_id is not null then
    update public.flight_fares
      set seats_available = seats_available - seats, updated_at = now()
      where id = b.return_fare_id and seats_available >= seats;
    if not found then
      raise exception 'not_enough_seats_return';
    end if;
  end if;

  update public.flight_bookings
    set status = 'confirmed',
        amount_paid_inr = p_amount_paid_inr,
        payment_method = coalesce(p_payment_method, ''),
        payment_reference = coalesce(p_payment_reference, ''),
        paid_at = now(),
        updated_at = now()
    where id = p_booking_id;
end;
$$;

revoke all on function public.confirm_flight_booking(uuid, integer, text, text) from public, anon;
grant execute on function public.confirm_flight_booking(uuid, integer, text, text) to authenticated;

-- ---------------------------------------------------------------------------
-- Admin: cancel a booking, optionally putting a confirmed booking's seats
-- back on sale.
-- ---------------------------------------------------------------------------
create or replace function public.cancel_flight_booking(
  p_booking_id uuid,
  p_return_seats boolean
) returns void
language plpgsql
security invoker
set search_path = ''
as $$
declare
  b public.flight_bookings%rowtype;
begin
  select * into b from public.flight_bookings where id = p_booking_id for update;
  if not found then
    raise exception 'booking_not_found';
  end if;
  if b.status = 'cancelled' then
    raise exception 'booking_already_cancelled';
  end if;

  if b.status = 'confirmed' and p_return_seats then
    update public.flight_fares
      set seats_available = seats_available + b.adults + b.children, updated_at = now()
      where id in (b.outbound_fare_id, b.return_fare_id);
  end if;

  update public.flight_bookings
    set status = 'cancelled', cancelled_at = now(), updated_at = now()
    where id = p_booking_id;
end;
$$;

revoke all on function public.cancel_flight_booking(uuid, boolean) from public, anon;
grant execute on function public.cancel_flight_booking(uuid, boolean) to authenticated;

-- Let the API see the new tables and functions straight away.
notify pgrst, 'reload schema';
