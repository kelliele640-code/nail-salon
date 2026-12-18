-- Pedi N Nails Howard: staff back office (/staff).
-- Run AFTER schema.sql, once, in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run. Safe to run again.
--
-- What it adds:
--   staff_profiles         who may use /staff, their login ID and role (owner/admin/staff)
--   calendar_events        shifts, walk-ins, meetings, time off, reminders
--   inventory_items        supplies, stock on hand, reorder point, target level, lead time
--   service_supplies       how much of each supply one service uses ("recipe" per service)
--   service_logs           services done (one row = a service x number of clients)
--   inventory_movements    every stock change: restock, manual use, adjustment, automatic deduction
--   inventory_status view  stock, average daily use, days left and suggested order quantity
--
-- Automatic deduction:
--   * inserting a service_log deducts its recipe x clients from stock;
--   * setting a booking's status to 'completed' logs its services (so stock drops);
--   * moving it away from 'completed', or deleting a log, puts the stock back.
--
-- Security: Row Level Security on every table. Only signed-in users with an ACTIVE staff_profiles row can read
-- anything; only owner/admin can change items, recipes and staff roles. Turn OFF public sign-ups in
-- Supabase -> Authentication -> Sign In / Providers -> "Allow new users to sign up", since staff accounts are
-- created by scripts/staff-accounts.mjs.

-- ---------------------------------------------------------------- staff
create table if not exists public.staff_profiles (
  id                   uuid primary key references auth.users (id) on delete cascade,
  created_at           timestamptz not null default now(),
  login_id             text not null unique,
  display_name         text not null,
  role                 text not null default 'staff' check (role in ('owner', 'admin', 'staff')),
  active               boolean not null default true,
  must_change_password boolean not null default true
);

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_profiles where id = auth.uid() and active);
$$;

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.staff_profiles where id = auth.uid() and active and role in ('owner', 'admin'));
$$;

-- Called after a staff member sets their own password on first sign-in.
create or replace function public.mark_password_changed() returns void
language sql security definer set search_path = public as $$
  update public.staff_profiles set must_change_password = false where id = auth.uid();
$$;

-- ---------------------------------------------------------------- calendar
create table if not exists public.calendar_events (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  created_by uuid references auth.users (id) on delete set null default auth.uid(),
  title      text not null check (length(title) between 1 and 120),
  kind       text not null default 'other' check (kind in ('shift', 'appointment', 'meeting', 'time_off', 'reminder', 'other')),
  starts_at  timestamptz not null,
  ends_at    timestamptz not null,
  staff_id   uuid references public.staff_profiles (id) on delete set null,  -- who it is for (optional)
  notes      text,
  check (ends_at >= starts_at)
);
create index if not exists calendar_events_starts_idx on public.calendar_events (starts_at);

-- ---------------------------------------------------------------- inventory
create table if not exists public.inventory_items (
  id             uuid primary key default gen_random_uuid(),
  slug           text not null unique,
  name           text not null,
  category       text not null default 'General',
  unit           text not null default 'each',          -- what one unit is: bottle, box, pair, litre...
  on_hand        numeric(12, 3) not null default 0,      -- changed only through inventory_movements
  reorder_point  numeric(12, 3) not null default 0,      -- warn at or below this
  par_level      numeric(12, 3) not null default 0,      -- the level to fill back up to
  pack_size      numeric(12, 3) not null default 1 check (pack_size > 0),  -- suggested orders round up to this
  lead_time_days integer not null default 7 check (lead_time_days >= 0),  -- days from ordering to delivery
  supplier       text,
  cost_per_unit  numeric(10, 2),
  notes          text,
  active         boolean not null default true
);

create table if not exists public.service_supplies (
  service_key text not null,                  -- same key as bookings.services[].key, e.g. 'manicures:1'
  item_id     uuid not null references public.inventory_items (id) on delete cascade,
  qty         numeric(12, 4) not null check (qty > 0),  -- in the item's unit, per client
  primary key (service_key, item_id)
);

create table if not exists public.service_logs (
  id           uuid primary key default gen_random_uuid(),
  created_at   timestamptz not null default now(),
  created_by   uuid references auth.users (id) on delete set null default auth.uid(),
  service_key  text not null,
  service_name text not null,
  clients      integer not null default 1 check (clients between 1 and 100),
  performed_at timestamptz not null default now(),
  booking_id   uuid references public.bookings (id) on delete set null,
  notes        text
);
create index if not exists service_logs_performed_idx on public.service_logs (performed_at);
create index if not exists service_logs_booking_idx on public.service_logs (booking_id);

create table if not exists public.inventory_movements (
  id             uuid primary key default gen_random_uuid(),
  created_at     timestamptz not null default now(),
  created_by     uuid references auth.users (id) on delete set null default auth.uid(),
  item_id        uuid not null references public.inventory_items (id) on delete cascade,
  delta          numeric(12, 3) not null check (delta <> 0),  -- + adds stock, - removes it
  reason         text not null check (reason in ('restock', 'use', 'adjust', 'service', 'undo')),
  service_log_id uuid references public.service_logs (id) on delete set null,
  note           text
);
create index if not exists inventory_movements_item_idx on public.inventory_movements (item_id, created_at);

-- Every movement updates the item's stock.
create or replace function public.apply_inventory_movement() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  update public.inventory_items set on_hand = on_hand + new.delta where id = new.item_id;
  return new;
end $$;
drop trigger if exists inventory_movements_apply on public.inventory_movements;
create trigger inventory_movements_apply after insert on public.inventory_movements
  for each row execute function public.apply_inventory_movement();

-- A logged service deducts its recipe x clients.
create or replace function public.deduct_for_service_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.inventory_movements (item_id, delta, reason, service_log_id, created_by, note)
  select s.item_id, -(s.qty * new.clients), 'service', new.id, new.created_by,
         new.service_name || ' x ' || new.clients
  from public.service_supplies s
  join public.inventory_items i on i.id = s.item_id and i.active
  where s.service_key = new.service_key;
  return new;
end $$;
drop trigger if exists service_logs_deduct on public.service_logs;
create trigger service_logs_deduct after insert on public.service_logs
  for each row execute function public.deduct_for_service_log();

-- Deleting a log puts back exactly what it took.
create or replace function public.restore_for_service_log() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.inventory_movements (item_id, delta, reason, created_by, note)
  select m.item_id, -m.delta, 'undo', auth.uid(), 'Undo: ' || coalesce(m.note, old.service_name)
  from public.inventory_movements m
  where m.service_log_id = old.id and m.reason = 'service';
  return old;
end $$;
drop trigger if exists service_logs_restore on public.service_logs;
create trigger service_logs_restore before delete on public.service_logs
  for each row execute function public.restore_for_service_log();

-- A booking marked 'completed' logs each of its services once; leaving 'completed' removes those logs.
create or replace function public.log_completed_booking() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'completed' and old.status is distinct from 'completed' then
    insert into public.service_logs (service_key, service_name, clients, performed_at, booking_id, created_by, notes)
    select s->>'key', coalesce(s->>'name', s->>'key'), 1,
           ((new.appointment_date + new.appointment_time) at time zone 'America/Toronto'),
           new.id, auth.uid(), 'From booking'
    from jsonb_array_elements(new.services) s
    where s ? 'key';
  elsif old.status = 'completed' and new.status is distinct from 'completed' then
    delete from public.service_logs where booking_id = new.id;
  end if;
  return new;
end $$;
drop trigger if exists bookings_log_completed on public.bookings;
create trigger bookings_log_completed after update of status on public.bookings
  for each row execute function public.log_completed_booking();

-- Stock status with a usage-based reorder suggestion.
--   daily_use       = supplies used by services and by hand over the last 30 days / 30
--   days_left       = on_hand / daily_use
--   needs_reorder   = at or below the reorder point, or would run out before a new order arrives (+7 days margin)
--   suggested_order = enough to reach the larger of par_level and (lead time + 21 days) of use, rounded up to pack_size
create or replace view public.inventory_status with (security_invoker = true) as
with use30 as (
  select item_id, -sum(delta) as used
  from public.inventory_movements
  where reason in ('service', 'use', 'undo') and created_at >= now() - interval '30 days'
  group by item_id
), base as (
  select i.*, greatest(coalesce(u.used, 0), 0) / 30.0 as daily_use
  from public.inventory_items i left join use30 u on u.item_id = i.id
  where i.active
)
select b.*,
  round(b.daily_use, 3) as daily_use_rounded,
  case when b.daily_use > 0 then floor(b.on_hand / b.daily_use)::int end as days_left,
  (b.on_hand <= b.reorder_point
    or (b.daily_use > 0 and b.on_hand / b.daily_use <= b.lead_time_days + 7)) as needs_reorder,
  greatest(0, ceil(greatest(b.par_level, b.daily_use * (b.lead_time_days + 21)) - b.on_hand)) as shortfall,
  ceil(greatest(0, greatest(b.par_level, b.daily_use * (b.lead_time_days + 21)) - b.on_hand) / b.pack_size) * b.pack_size
    as suggested_order
from base b;

-- ---------------------------------------------------------------- row level security
alter table public.staff_profiles enable row level security;
alter table public.calendar_events enable row level security;
alter table public.inventory_items enable row level security;
alter table public.service_supplies enable row level security;
alter table public.service_logs enable row level security;
alter table public.inventory_movements enable row level security;

drop policy if exists "staff read profiles" on public.staff_profiles;
create policy "staff read profiles" on public.staff_profiles for select to authenticated using (public.is_staff());
drop policy if exists "admin edit profiles" on public.staff_profiles;
create policy "admin edit profiles" on public.staff_profiles for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "staff read events" on public.calendar_events;
create policy "staff read events" on public.calendar_events for select to authenticated using (public.is_staff());
drop policy if exists "staff add events" on public.calendar_events;
create policy "staff add events" on public.calendar_events for insert to authenticated
  with check (public.is_staff() and created_by = auth.uid());
drop policy if exists "own or admin edit events" on public.calendar_events;
create policy "own or admin edit events" on public.calendar_events for update to authenticated
  using (public.is_staff() and (created_by = auth.uid() or public.is_admin()))
  with check (public.is_staff() and (created_by = auth.uid() or public.is_admin()));
drop policy if exists "own or admin delete events" on public.calendar_events;
create policy "own or admin delete events" on public.calendar_events for delete to authenticated
  using (public.is_staff() and (created_by = auth.uid() or public.is_admin()));

drop policy if exists "staff read items" on public.inventory_items;
create policy "staff read items" on public.inventory_items for select to authenticated using (public.is_staff());
drop policy if exists "admin write items" on public.inventory_items;
create policy "admin write items" on public.inventory_items for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "staff read recipes" on public.service_supplies;
create policy "staff read recipes" on public.service_supplies for select to authenticated using (public.is_staff());
drop policy if exists "admin write recipes" on public.service_supplies;
create policy "admin write recipes" on public.service_supplies for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "staff read logs" on public.service_logs;
create policy "staff read logs" on public.service_logs for select to authenticated using (public.is_staff());
drop policy if exists "staff add logs" on public.service_logs;
create policy "staff add logs" on public.service_logs for insert to authenticated
  with check (public.is_staff() and created_by = auth.uid());
drop policy if exists "admin delete logs" on public.service_logs;
create policy "admin delete logs" on public.service_logs for delete to authenticated using (public.is_admin());

drop policy if exists "staff read movements" on public.inventory_movements;
create policy "staff read movements" on public.inventory_movements for select to authenticated using (public.is_staff());
drop policy if exists "staff add movements" on public.inventory_movements;
create policy "staff add movements" on public.inventory_movements for insert to authenticated
  with check (public.is_staff() and created_by = auth.uid() and reason in ('restock', 'use', 'adjust'));

-- Bookings: staff can read them and change only the status (confirm, cancel, complete, no-show).
drop policy if exists "staff read bookings" on public.bookings;
create policy "staff read bookings" on public.bookings for select to authenticated using (public.is_staff());
drop policy if exists "staff update booking status" on public.bookings;
create policy "staff update booking status" on public.bookings for update to authenticated
  using (public.is_staff()) with check (public.is_staff());
revoke update on public.bookings from authenticated;
grant update (status) on public.bookings to authenticated;

-- Stock only changes through movements, never by editing on_hand directly from the browser.
revoke update on public.inventory_items from authenticated;
grant update (name, category, unit, reorder_point, par_level, pack_size, lead_time_days, supplier, cost_per_unit, notes, active)
  on public.inventory_items to authenticated;
-- Staff can't promote themselves: only these columns are editable, and only by admins (policy above).
revoke update on public.staff_profiles from authenticated;
grant update (display_name, role, active) on public.staff_profiles to authenticated;

grant execute on function public.mark_password_changed() to authenticated;
grant select on public.inventory_status to authenticated;

-- ---------------------------------------------------------------- starter supplies (EXAMPLES: edit in /staff)
-- Quantities and usage are rough examples. The owner should set real stock, reorder points and usage.
insert into public.inventory_items (slug, name, category, unit, on_hand, reorder_point, par_level, pack_size, lead_time_days) values
  ('gloves',          'Nitrile gloves',              'Hygiene',   'pair',          400, 100, 600, 50,  5),
  ('liners',          'Pedicure tub liners',         'Hygiene',   'each',          150,  40, 250, 50,  5),
  ('towels',          'Disposable towels',           'Hygiene',   'each',          300,  80, 500, 100, 5),
  ('files',           'Nail files (single use)',     'Tools',     'each',          200,  50, 300, 50,  5),
  ('buffers',         'Buffers (single use)',        'Tools',     'each',          200,  50, 300, 50,  5),
  ('cotton',          'Cotton pads',                 'Hygiene',   'pad',           800, 200, 1200, 200, 5),
  ('acetone',         'Acetone',                     'Removal',   'litre',           8,   2, 12,  4,   5),
  ('foil',            'Removal foil wraps',          'Removal',   'each',          300, 100, 500, 100, 5),
  ('gel-base',        'Gel base coat',               'Gel',       'bottle',          6,   2, 8,   1,   7),
  ('gel-top',         'Gel top coat',                'Gel',       'bottle',          6,   2, 8,   1,   7),
  ('polish-top',      'Regular top coat',            'Polish',    'bottle',          6,   2, 8,   1,   7),
  ('dip-liquids',     'Dip liquid set',              'Dip',       'set',             4,   1, 6,   1,   7),
  ('acrylic-powder',  'Acrylic powder',              'Acrylic',   'jar',             4,   1, 6,   1,   7),
  ('monomer',         'Acrylic liquid (monomer)',    'Acrylic',   'litre',           3,   1, 4,   1,   7),
  ('gelx-tips',       'Gel-X tips',                  'Gel-X',     'box',             3,   1, 4,   1,   10),
  ('builder-gel',     'Builder gel',                 'Gel',       'jar',             4,   1, 6,   1,   7),
  ('chrome-powder',   'Chrome / cat-eye powder',     'Nail art',  'jar',             4,   1, 6,   1,   10),
  ('sugar-scrub',     'Sugar scrub',                 'Spa',       'jar',             4,   1, 6,   1,   7),
  ('foot-mask',       'Foot mask',                   'Spa',       'packet',         40,  10, 60,  20,  7),
  ('paraffin',        'Paraffin wax',                'Spa',       'kg',              4,   1, 6,   1,   7),
  ('hard-wax',        'Hard wax',                    'Waxing',    'kg',              2, 0.5, 3,   1,   7),
  ('wax-sticks',      'Wax applicator sticks',       'Waxing',    'each',          300, 100, 500, 100, 5)
on conflict (slug) do nothing;

-- Usage per client for each service on the menu (keys match lib/salon.ts: '<category id>:<position>').
insert into public.service_supplies (service_key, item_id, qty)
select v.service_key, i.id, v.qty
from (values
  -- Manicures
  ('manicures:0', 'gloves', 1), ('manicures:0', 'files', 1), ('manicures:0', 'buffers', 1), ('manicures:0', 'towels', 1), ('manicures:0', 'polish-top', 0.02),
  ('manicures:1', 'gloves', 1), ('manicures:1', 'files', 1), ('manicures:1', 'buffers', 1), ('manicures:1', 'towels', 1), ('manicures:1', 'gel-base', 0.03), ('manicures:1', 'gel-top', 0.03),
  ('manicures:2', 'gloves', 1), ('manicures:2', 'files', 1), ('manicures:2', 'buffers', 1), ('manicures:2', 'towels', 1), ('manicures:2', 'dip-liquids', 0.04),
  ('manicures:3', 'gloves', 1), ('manicures:3', 'cotton', 2), ('manicures:3', 'polish-top', 0.01),
  -- Pedicures
  ('pedicures:0', 'gloves', 1), ('pedicures:0', 'liners', 1), ('pedicures:0', 'towels', 2), ('pedicures:0', 'files', 1), ('pedicures:0', 'buffers', 1), ('pedicures:0', 'polish-top', 0.02),
  ('pedicures:1', 'gloves', 1), ('pedicures:1', 'liners', 1), ('pedicures:1', 'towels', 3), ('pedicures:1', 'files', 1), ('pedicures:1', 'buffers', 1), ('pedicures:1', 'polish-top', 0.02), ('pedicures:1', 'sugar-scrub', 0.05), ('pedicures:1', 'foot-mask', 1),
  ('pedicures:2', 'gloves', 1), ('pedicures:2', 'liners', 1), ('pedicures:2', 'towels', 3), ('pedicures:2', 'files', 1), ('pedicures:2', 'buffers', 1), ('pedicures:2', 'polish-top', 0.02), ('pedicures:2', 'sugar-scrub', 0.07), ('pedicures:2', 'foot-mask', 1), ('pedicures:2', 'paraffin', 0.1),
  ('pedicures:3', 'gloves', 1), ('pedicures:3', 'liners', 1), ('pedicures:3', 'towels', 2), ('pedicures:3', 'files', 1), ('pedicures:3', 'buffers', 1), ('pedicures:3', 'gel-base', 0.03), ('pedicures:3', 'gel-top', 0.03),
  -- Enhancements
  ('enhancements:0', 'gloves', 1), ('enhancements:0', 'files', 1), ('enhancements:0', 'buffers', 1), ('enhancements:0', 'gelx-tips', 0.02), ('enhancements:0', 'gel-base', 0.03), ('enhancements:0', 'gel-top', 0.03),
  ('enhancements:1', 'gloves', 1), ('enhancements:1', 'files', 1), ('enhancements:1', 'buffers', 1), ('enhancements:1', 'acrylic-powder', 0.05), ('enhancements:1', 'monomer', 0.03), ('enhancements:1', 'gel-top', 0.03),
  ('enhancements:2', 'gloves', 1), ('enhancements:2', 'files', 1), ('enhancements:2', 'buffers', 1), ('enhancements:2', 'acrylic-powder', 0.03), ('enhancements:2', 'monomer', 0.02), ('enhancements:2', 'gel-top', 0.03),
  ('enhancements:3', 'gloves', 1), ('enhancements:3', 'files', 1), ('enhancements:3', 'buffers', 1), ('enhancements:3', 'builder-gel', 0.05), ('enhancements:3', 'gel-top', 0.03),
  -- Combos
  ('combos:0', 'gloves', 2), ('combos:0', 'liners', 1), ('combos:0', 'towels', 3), ('combos:0', 'files', 2), ('combos:0', 'buffers', 2), ('combos:0', 'polish-top', 0.04),
  ('combos:1', 'gloves', 2), ('combos:1', 'liners', 1), ('combos:1', 'towels', 4), ('combos:1', 'files', 2), ('combos:1', 'buffers', 2), ('combos:1', 'gel-base', 0.03), ('combos:1', 'gel-top', 0.03), ('combos:1', 'polish-top', 0.02), ('combos:1', 'sugar-scrub', 0.05), ('combos:1', 'foot-mask', 1),
  -- Nail art
  ('nail-art:2', 'chrome-powder', 0.02),
  -- Add-ons and removal
  ('add-ons:0', 'acetone', 0.05), ('add-ons:0', 'cotton', 10), ('add-ons:0', 'foil', 10),
  ('add-ons:1', 'acetone', 0.1), ('add-ons:1', 'cotton', 10), ('add-ons:1', 'foil', 10), ('add-ons:1', 'files', 1),
  ('add-ons:3', 'paraffin', 0.1),
  -- Waxing
  ('waxing:0', 'hard-wax', 0.01), ('waxing:0', 'wax-sticks', 3), ('waxing:0', 'gloves', 1),
  ('waxing:1', 'hard-wax', 0.01), ('waxing:1', 'wax-sticks', 2), ('waxing:1', 'gloves', 1),
  ('waxing:2', 'hard-wax', 0.04), ('waxing:2', 'wax-sticks', 6), ('waxing:2', 'gloves', 1),
  ('waxing:3', 'hard-wax', 0.03), ('waxing:3', 'wax-sticks', 4), ('waxing:3', 'gloves', 1),
  -- Kids
  ('kids:0', 'gloves', 1), ('kids:0', 'files', 1), ('kids:0', 'polish-top', 0.01),
  ('kids:1', 'gloves', 1), ('kids:1', 'liners', 1), ('kids:1', 'towels', 1), ('kids:1', 'files', 1), ('kids:1', 'polish-top', 0.01),
  ('kids:2', 'gloves', 1), ('kids:2', 'cotton', 2), ('kids:2', 'polish-top', 0.01)
) as v (service_key, slug, qty)
join public.inventory_items i on i.slug = v.slug
on conflict (service_key, item_id) do nothing;
