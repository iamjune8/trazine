-- Flight fares: the agency's own discounted seats (group/series fares and
-- blocked inventory), loaded by hand in /admin/flights and shown on
-- /flights. A row is one flight on one date at one fare.
--
-- The public site only ever sees rows that are switched on, still have
-- seats, and haven't departed yet; that rule lives in the RLS policy below,
-- so it holds even if a page forgets to filter.
--
-- Run once in the Supabase SQL editor (Dashboard → SQL → New query).

create table if not exists public.flight_fares (
  id uuid primary key default gen_random_uuid(),

  airline_name text not null check (char_length(airline_name) between 2 and 60),
  airline_code text not null default '' check (airline_code ~ '^([A-Z0-9]{2})?$'),
  flight_number text not null check (char_length(flight_number) between 2 and 40),

  origin_code text not null check (origin_code ~ '^[A-Z]{3}$'),
  origin_city text not null check (char_length(origin_city) between 2 and 60),
  destination_code text not null check (destination_code ~ '^[A-Z]{3}$'),
  destination_city text not null check (char_length(destination_city) between 2 and 60),

  -- Local airport times, the way airlines print a schedule.
  depart_date date not null,
  depart_time time not null,
  arrive_time time not null,
  arrive_day_offset smallint not null default 0 check (arrive_day_offset between 0 and 2),
  duration_minutes integer not null check (duration_minutes between 20 and 2880),
  stops smallint not null default 0 check (stops between 0 and 3),
  via text not null default '' check (char_length(via) <= 60),

  cabin text not null default 'Economy'
    check (cabin in ('Economy', 'Premium economy', 'Business', 'First')),
  fare_label text not null default 'Special fare' check (char_length(fare_label) <= 40),
  fare_inr integer not null check (fare_inr > 0),
  -- Optional "usual" fare, shown struck through to make the saving clear.
  market_fare_inr integer check (market_fare_inr is null or market_fare_inr >= fare_inr),
  seats_available integer not null default 0 check (seats_available between 0 and 500),
  -- The airline/group PNR the seats sit on. For the team only: visitors
  -- can't read this column (see the grants at the end of this file).
  pnr text not null default '' check (pnr ~ '^[A-Z0-9]{0,10}$'),

  refundable boolean not null default false,
  baggage text not null default '' check (char_length(baggage) <= 80),
  notes text not null default '' check (char_length(notes) <= 300),
  active boolean not null default true,

  check (origin_code <> destination_code),

  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- For databases that ran the first version of this file, before PNRs.
alter table public.flight_fares
  add column if not exists pnr text not null default ''
  check (pnr ~ '^[A-Z0-9]{0,10}$');

create index if not exists flight_fares_route_date_idx
  on public.flight_fares (origin_code, destination_code, depart_date);

-- The Excel seat upload matches rows on flight number + date (+ PNR).
create index if not exists flight_fares_flight_date_idx
  on public.flight_fares (flight_number, depart_date);

alter table public.flight_fares enable row level security;

-- Visitors: only live fares with seats left, from today (India time) on.
drop policy if exists "Public can read live flight fares" on public.flight_fares;
create policy "Public can read live flight fares"
  on public.flight_fares for select
  to anon
  using (
    active
    and seats_available > 0
    and depart_date >= (now() at time zone 'Asia/Kolkata')::date
  );

-- Signed-in admins: everything, including sold-out and hidden rows.
drop policy if exists "Admins manage flight fares" on public.flight_fares;
create policy "Admins manage flight fares"
  on public.flight_fares for all
  to authenticated
  using (true)
  with check (true);

-- PNRs stay private. Visitors may read every column except pnr, so even a
-- hand-made API request can't list them (asking for pnr, or for *, is
-- refused). Add any new public column to this list.
revoke select on public.flight_fares from anon;
grant select (
  id, airline_name, airline_code, flight_number,
  origin_code, origin_city, destination_code, destination_city,
  depart_date, depart_time, arrive_time, arrive_day_offset, duration_minutes, stops, via,
  cabin, fare_label, fare_inr, market_fare_inr, seats_available,
  refundable, baggage, notes, active, created_at, updated_at
) on public.flight_fares to anon;
