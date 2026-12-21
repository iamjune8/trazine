-- Admin-only access for signed-in accounts.
--
-- Until now every rule said "any signed-in account may manage this table",
-- and Supabase let anyone create an account, so a stranger could confirm
-- their own email and read bookings, passports and enquiries or change
-- content. This adds an explicit admin list and one restrictive rule on
-- every table: a signed-in account must be on the list to read or change
-- anything. Visitors (anon) keep exactly what they had: public content,
-- sending enquiries, and booking requests and tickets through their own
-- functions.
--
-- Run the whole file in the Supabase SQL editor after putting your admin
-- login email on the admin_email line in step 2. It runs as one
-- transaction: if that email has no account, nothing changes.
-- Also turn off Authentication → Sign In / Providers → "Allow new users to
-- sign up", so no new accounts can be created.

-- ---------------------------------------------------------------------------
-- 1. The admin list, and is_admin() for rules and the website to ask.
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_at timestamptz not null default now()
);
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

create or replace function public.is_admin() returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.admin_users where user_id = (select auth.uid()));
$$;
revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- ---------------------------------------------------------------------------
-- 2. Put the admin account on the list. Stops everything if no account has
--    this email, so nobody gets locked out.
-- ---------------------------------------------------------------------------
do $$
declare
  admin_email text := 'REPLACE-WITH-YOUR-ADMIN-LOGIN-EMAIL';
begin
  insert into public.admin_users (user_id)
    select id from auth.users where lower(email) = lower(trim(admin_email))
    on conflict do nothing;
  if not exists (select 1 from public.admin_users) then
    raise exception 'No account uses the email "%", so nothing was changed. Put your admin login email on the admin_email line and run the file again.', admin_email;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 3. On every table with rules on, a signed-in account must be an admin.
--    Restrictive rules are added on top of the existing ones, so nothing a
--    visitor can do today changes.
-- ---------------------------------------------------------------------------
do $$
declare
  t record;
begin
  for t in
    select c.relname
    from pg_class c
    join pg_namespace n on n.oid = c.relnamespace
    where n.nspname = 'public' and c.relkind in ('r', 'p') and c.relrowsecurity
  loop
    execute format('drop policy if exists "Signed-in accounts must be admins" on public.%I', t.relname);
    execute format(
      'create policy "Signed-in accounts must be admins" on public.%I as restrictive for all to authenticated using ((select public.is_admin())) with check ((select public.is_admin()))',
      t.relname
    );
  end loop;
end $$;

notify pgrst, 'reload schema';

-- ---------------------------------------------------------------------------
-- 4. What it did. Every table should say "admin-only"; anything else needs a
--    look. "total accounts" above "admins" means accounts that are not admins
--    exist: check them in Authentication → Users.
-- ---------------------------------------------------------------------------
select 'accounts' as kind, 'total accounts' as name, (select count(*) from auth.users)::text as status
union all
select 'accounts', 'admins', (select count(*) from public.admin_users)::text
union all
select
  case c.relkind when 'v' then 'view' when 'm' then 'view' else 'table' end,
  c.relname::text,
  case
    when c.relkind in ('v', 'm') then 'view: check what it shows'
    when not c.relrowsecurity then 'RULES OFF: visitors may read and change it'
    when exists (
      select 1 from pg_policies p
      where p.schemaname = 'public' and p.tablename = c.relname
        and p.policyname = 'Signed-in accounts must be admins'
    ) then 'admin-only for signed-in accounts'
    else 'NOT GUARDED'
  end
from pg_class c
join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'p', 'v', 'm')
union all
select 'function', p.proname::text, 'runs with owner rights'
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prosecdef
order by 1, 2;
