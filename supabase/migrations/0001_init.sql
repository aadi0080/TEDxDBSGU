-- TEDxDBSGU — initial schema
-- Run with the Supabase SQL editor or `supabase db push`.
-- The browser only ever uses the anon key. All admin writes are performed by
-- the server with a service-role key or by SECURITY DEFINER functions.

create extension if not exists "pgcrypto";

-- ── Shared helpers ─────────────────────────────────────────────────
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where id = auth.uid() and active = true and role in ('owner','admin','editor')
  );
$$;

create or replace function public.is_owner()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users
    where id = auth.uid() and active = true and role = 'owner'
  );
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end;
$$;

-- ── Tables ─────────────────────────────────────────────────────────
create table if not exists public.admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text not null unique,
  name text not null default 'Administrator',
  role text not null default 'editor' check (role in ('owner','admin','editor')),
  active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists public.speakers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  profession text not null default '',
  designation text not null default '',
  bio text not null default '',
  image text not null default '',
  social jsonb not null default '{}'::jsonb,
  featured boolean not null default false,
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  theme text not null default '',
  description text not null default '',
  date text not null default '',
  time text not null default '',
  venue text not null default '',
  banner text not null default '',
  highlights text not null default '',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.event_schedule (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  start_time text not null default '',
  end_time text not null default '',
  speaker text not null default '',
  description text not null default '',
  category text not null default '',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  designation text not null default '',
  department text not null default '',
  description text not null default '',
  image text not null default '',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.sponsors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  category text not null default 'Other Partners',
  logo text not null default '',
  url text not null default '',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.gallery (
  id uuid primary key default gen_random_uuid(),
  title text not null default '',
  caption text not null default '',
  category text not null default 'Event',
  image text not null default '',
  sort_order integer not null default 0,
  published boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.ticket_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  price numeric(10,2) not null check (price >= 0),
  description text not null default '',
  quantity integer not null default 0 check (quantity >= 0),
  sales_start timestamptz,
  sales_end timestamptz,
  badge text not null default '',
  enabled boolean not null default true,
  sold_out boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.registrations (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  full_name text not null,
  email text not null,
  phone text not null,
  organization text not null default '',
  ticket_id uuid not null references public.ticket_categories(id),
  ticket_name text not null,
  price_paid numeric(10,2) not null,
  currency text not null default 'INR',
  payment_status text not null default 'awaiting_payment'
    check (payment_status in ('pending','awaiting_payment','paid','refunded','cancelled')),
  payment_provider text,
  payment_id text,
  notes text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  registration_id uuid not null references public.registrations(id) on delete restrict,
  provider text not null default 'razorpay',
  order_id text not null unique,
  payment_id text,
  amount numeric(10,2) not null,
  currency text not null default 'INR',
  status text not null default 'created',
  reference text not null,
  verified_at timestamptz,
  created_at timestamptz not null default now()
);

-- ── Indexes ────────────────────────────────────────────────────────
create index if not exists idx_speakers_published_order on public.speakers(published, sort_order);
create index if not exists idx_schedule_order on public.event_schedule(sort_order);
create index if not exists idx_team_published_order on public.team_members(published, sort_order);
create index if not exists idx_sponsors_published_order on public.sponsors(published, sort_order);
create index if not exists idx_gallery_published_order on public.gallery(published, sort_order);
create index if not exists idx_tickets_enabled on public.ticket_categories(enabled, sort_order);
create index if not exists idx_registrations_email on public.registrations(email);
create index if not exists idx_registrations_ticket on public.registrations(ticket_id);
create index if not exists idx_registrations_status on public.registrations(payment_status);
create index if not exists idx_payments_registration on public.payments(registration_id);
create index if not exists idx_payments_order on public.payments(order_id);

-- ── Row Level Security ─────────────────────────────────────────────
alter table public.admin_users enable row level security;
alter table public.site_settings enable row level security;
alter table public.speakers enable row level security;
alter table public.events enable row level security;
alter table public.event_schedule enable row level security;
alter table public.team_members enable row level security;
alter table public.sponsors enable row level security;
alter table public.gallery enable row level security;
alter table public.ticket_categories enable row level security;
alter table public.registrations enable row level security;
alter table public.payments enable row level security;

-- Public content: only published rows are readable.
create policy "public_read_speakers" on public.speakers for select using (published);
create policy "public_read_events" on public.events for select using (published);
create policy "public_read_schedule" on public.event_schedule for select using (published);
create policy "public_read_team" on public.team_members for select using (published);
create policy "public_read_sponsors" on public.sponsors for select using (published);
create policy "public_read_gallery" on public.gallery for select using (published);
create policy "public_read_tickets" on public.ticket_categories for select using (enabled);
create policy "public_read_settings" on public.site_settings for select using (true);

-- Admin read policies.
create policy "admin_read_admin_users" on public.admin_users for select using (public.is_admin());
create policy "admin_read_all_speakers" on public.speakers for select using (public.is_admin());
create policy "admin_read_all_events" on public.events for select using (public.is_admin());
create policy "admin_read_all_schedule" on public.event_schedule for select using (public.is_admin());
create policy "admin_read_all_team" on public.team_members for select using (public.is_admin());
create policy "admin_read_all_sponsors" on public.sponsors for select using (public.is_admin());
create policy "admin_read_all_gallery" on public.gallery for select using (public.is_admin());
create policy "admin_read_all_tickets" on public.ticket_categories for select using (public.is_admin());
create policy "admin_read_registrations" on public.registrations for select using (public.is_admin());
create policy "admin_read_payments" on public.payments for select using (public.is_admin());

-- No anon/authenticated write policies: writes go through the service role.
-- Admin users can only be managed by an owner via the service role.

-- ── Public registration function (price calculated in the database) ─
create or replace function public.create_registration(
  p_full_name text,
  p_email text,
  p_phone text,
  p_organization text,
  p_ticket_id uuid
)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  t ticket_categories%rowtype;
  sold integer;
  r registrations%rowtype;
begin
  select * into t from ticket_categories where id = p_ticket_id and enabled = true;
  if not found then raise exception 'This ticket is not available.'; end if;
  if t.sold_out then raise exception 'This ticket is sold out.'; end if;
  if t.sales_start is not null and t.sales_start > now() then raise exception 'Ticket sales have not started yet.'; end if;
  if t.sales_end is not null and t.sales_end < now() then raise exception 'Ticket sales have ended.'; end if;

  select count(*) into sold from registrations
    where ticket_id = p_ticket_id and payment_status in ('paid','awaiting_payment');
  if t.quantity > 0 and sold >= t.quantity then
    update ticket_categories set sold_out = true where id = p_ticket_id;
    raise exception 'This ticket is sold out.';
  end if;

  if exists (select 1 from registrations where email = p_email and ticket_id = p_ticket_id) then
    raise exception 'A registration already exists for this email and ticket.';
  end if;

  insert into registrations (reference, full_name, email, phone, organization,
    ticket_id, ticket_name, price_paid, currency, payment_status)
  values (
    'TEDXDBSGU-' || upper(substr(encode(gen_random_bytes(4),'hex'),1,8)),
    trim(p_full_name), trim(p_email), trim(p_phone), coalesce(trim(p_organization),''),
    t.id, t.name, t.price, 'INR', 'awaiting_payment'
  ) returning * into r;

  return jsonb_build_object(
    'reference', r.reference, 'fullName', r.full_name, 'email', r.email,
    'ticketName', r.ticket_name, 'pricePaid', r.price_paid,
    'paymentStatus', r.payment_status
  );
end;
$$;

revoke all on function public.create_registration(text,text,text,text,uuid) from public;
grant execute on function public.create_registration(text,text,text,text,uuid) to anon, authenticated;

insert into public.site_settings (id, data)
values (1, '{
  "siteTitle":"TEDxDBSGU",
  "hero":{"headingLineOne":"IDEAS","headingLineTwo":"WORTH","headingLineThree":"SPREADING","theme":"Official event theme — to be announced"},
  "contactEmail":"tedx@dbgu.edu.in"
}'::jsonb)
on conflict (id) do nothing;
