-- Pedi N Nails Howard: tables for booking requests, contact messages and gift card requests.
-- Run once in Supabase: Dashboard -> SQL Editor -> New query -> paste -> Run. Safe to run again.
--
-- Row Level Security is on with no policies, so the public (publishable) key can't read or write these tables.
-- The website writes to them from the server with the secret key, which bypasses RLS.
-- Staff can see and edit everything in Dashboard -> Table Editor.

create table if not exists public.bookings (
  id               uuid primary key default gen_random_uuid(),
  created_at       timestamptz not null default now(),
  status           text not null default 'requested'
                   check (status in ('requested', 'confirmed', 'cancelled', 'completed', 'no_show')),
  first_name       text not null,
  last_name        text,
  phone            text not null,
  email            text not null,
  notes            text,
  services         jsonb not null,          -- [{ "key": "manicures:1", "name": "Gel Manicure", "min": 45, "price": 40, "from": false }]
  technician       text not null,           -- a technician's name, or 'Any'
  appointment_date date not null,           -- salon local date (America/Toronto)
  appointment_time time not null,           -- salon local start time
  duration_min     integer not null check (duration_min > 0),
  estimated_total  integer not null check (estimated_total >= 0),
  total_is_from    boolean not null default false
);
create index if not exists bookings_appointment_idx on public.bookings (appointment_date, appointment_time);

create table if not exists public.contact_messages (
  id         uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  status     text not null default 'new' check (status in ('new', 'replied', 'closed')),
  name       text not null,
  contact    text not null,                 -- phone or email, as typed
  message    text not null
);

create table if not exists public.gift_card_requests (
  id              uuid primary key default gen_random_uuid(),
  created_at      timestamptz not null default now(),
  status          text not null default 'pending_payment'
                  check (status in ('pending_payment', 'paid', 'sent', 'cancelled')),
  design          text not null check (design in ('espresso', 'linen', 'blush')),
  amount          integer not null check (amount between 10 and 500),
  recipient_name  text not null,
  recipient_email text not null,
  sender_name     text not null,
  sender_email    text not null,
  send_on         date not null,
  message         text
);

alter table public.bookings enable row level security;
alter table public.contact_messages enable row level security;
alter table public.gift_card_requests enable row level security;
