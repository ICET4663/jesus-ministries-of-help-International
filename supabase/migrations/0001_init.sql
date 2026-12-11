-- =====================================================================
-- House of Help (Jesus Ministries of Help International) – database schema
-- Run once in the Supabase SQL editor (or `supabase db push`).
-- Every table has Row Level Security enabled. Visitors can only read
-- published content and submit forms; staff permissions depend on role.
-- =====================================================================


-- ---------------------------------------------------------------------
-- Roles & profiles
-- ---------------------------------------------------------------------
-- super_admin : everything, including managing staff accounts and roles
-- admin       : all content + prayer requests, messages, settings
-- editor      : public content only (events, sermons, gallery, etc.)
do $$ begin
  create type public.app_role as enum ('super_admin', 'admin', 'editor');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role public.app_role,            -- null = no dashboard access
  created_at timestamptz not null default now()
);

-- New auth users get a profile with NO role. A super admin grants access.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, coalesce(new.raw_user_meta_data ->> 'full_name', ''))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.current_app_role()
returns public.app_role language sql stable security definer set search_path = public as $$
  select role from public.profiles where id = auth.uid()
$$;

create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_app_role() is not null, false)
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_app_role() in ('admin', 'super_admin'), false)
$$;

create or replace function public.is_super_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce(public.current_app_role() = 'super_admin', false)
$$;

create or replace function public.touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------------------------------------------------------------------
-- Site settings (single row, id = 1)
-- ---------------------------------------------------------------------
create table if not exists public.site_settings (
  id smallint primary key default 1 check (id = 1),
  church_name text not null default 'Jesus Ministries of Help International',
  short_name text not null default 'House of Help',
  tagline text default 'A place of faith, hope, transformation and divine encounters.',
  address text,
  phone_numbers text[] not null default '{}',
  whatsapp_number text,              -- international format without +, e.g. 2348060860446
  email text,
  service_times jsonb not null default '[]',   -- [{ "day": "Sunday", "name": "...", "time": "..." }]
  socials jsonb not null default '{}',         -- { "facebook": url, "youtube": url, ... }
  map_query text,                              -- text used for the Google Maps embed
  directions text,
  welcome_title text,
  welcome_message text,
  welcome_signature text,
  history text,
  vision text,
  mission text,
  core_values jsonb not null default '[]',     -- [{ "title": "...", "description": "..." }]
  statement_of_faith text,
  giving_intro text,
  bank_accounts jsonb not null default '[]',   -- [{ "bank", "account_name", "account_number", "purpose" }]
  hero_image_url text,
  logo_url text,
  updated_at timestamptz not null default now()
);
insert into public.site_settings (id) values (1) on conflict (id) do nothing;

drop trigger if exists site_settings_touch on public.site_settings;
create trigger site_settings_touch before update on public.site_settings
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------
-- Content tables
-- ---------------------------------------------------------------------
create table if not exists public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 1 and 200),
  body text check (char_length(body) <= 2000),
  link_url text,
  link_label text,
  starts_at timestamptz,
  ends_at timestamptz,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 200),
  category text not null default 'programme'
    check (category in ('convention', 'special_service', 'prayer_meeting', 'revival', 'programme', 'other')),
  theme text,
  scripture text,
  summary text check (char_length(summary) <= 400),
  description text,
  venue text,
  start_date date not null,
  end_date date,
  time_note text,                     -- e.g. "Daily, 5:00 pm"
  ministering text,
  flyer_url text,
  registration_enabled boolean not null default false,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists events_start_idx on public.events (start_date desc);

create table if not exists public.event_registrations (
  id uuid primary key default gen_random_uuid(),
  event_id uuid not null references public.events (id) on delete cascade,
  full_name text not null check (char_length(full_name) between 1 and 120),
  phone text check (char_length(phone) <= 40),
  email text check (char_length(email) <= 200),
  attendees int not null default 1 check (attendees between 1 and 50),
  notes text check (char_length(notes) <= 1000),
  created_at timestamptz not null default now()
);
create index if not exists event_registrations_event_idx on public.event_registrations (event_id);

create table if not exists public.sermons (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  title text not null check (char_length(title) between 1 and 200),
  minister text,
  preached_on date,
  scripture text,
  description text,
  category text,
  topics text[] not null default '{}',
  youtube_url text,
  audio_url text,
  thumbnail_url text,
  featured boolean not null default false,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists sermons_date_idx on public.sermons (preached_on desc nulls last);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  title text,
  caption text,
  category text not null default 'services'
    check (category in ('services', 'worship', 'conventions', 'special_programmes', 'outreach', 'celebrations')),
  image_url text not null,
  taken_on date,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.ministries (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique,
  name text not null,
  summary text,
  description text,
  leader text,
  meeting_time text,
  image_url text,
  confirmed boolean not null default false,   -- shown as "details coming soon" until confirmed
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.leaders (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  title text,
  bio text,
  photo_url text,
  sort_order int not null default 0,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

do $$
declare t text;
begin
  foreach t in array array['announcements','events','sermons','gallery_images','ministries','leaders'] loop
    execute format('drop trigger if exists %1$s_touch on public.%1$s', t);
    execute format('create trigger %1$s_touch before update on public.%1$s for each row execute function public.touch_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------
-- Submissions from visitors
-- ---------------------------------------------------------------------
create table if not exists public.testimonies (
  id uuid primary key default gen_random_uuid(),
  name text check (char_length(name) <= 120),
  title text not null check (char_length(title) between 3 and 200),
  body text not null check (char_length(body) between 20 and 5000),
  image_path text,                    -- object in the private "submissions" bucket
  image_url text,                     -- public copy, set when approved
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  featured boolean not null default false,
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id),
  created_at timestamptz not null default now()
);

create table if not exists public.prayer_requests (
  id uuid primary key default gen_random_uuid(),
  name text check (char_length(name) <= 120),
  contact text check (char_length(contact) <= 200),
  message text not null check (char_length(message) between 5 and 5000),
  status text not null default 'new' check (status in ('new', 'praying', 'answered', 'closed')),
  notes text,
  created_at timestamptz not null default now()
);

create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(name) between 1 and 120),
  email text check (char_length(email) <= 200),
  phone text check (char_length(phone) <= 40),
  subject text check (char_length(subject) <= 200),
  message text not null check (char_length(message) between 5 and 5000),
  status text not null default 'new' check (status in ('new', 'read', 'replied', 'archived')),
  created_at timestamptz not null default now()
);

create table if not exists public.newsletter_subscribers (
  id uuid primary key default gen_random_uuid(),
  email text not null check (char_length(email) between 3 and 200),
  created_at timestamptz not null default now()
);
create unique index if not exists newsletter_email_unique on public.newsletter_subscribers (lower(email));

-- ---------------------------------------------------------------------
-- Row Level Security
-- ---------------------------------------------------------------------
alter table public.profiles enable row level security;
alter table public.site_settings enable row level security;
alter table public.announcements enable row level security;
alter table public.events enable row level security;
alter table public.event_registrations enable row level security;
alter table public.sermons enable row level security;
alter table public.gallery_images enable row level security;
alter table public.ministries enable row level security;
alter table public.leaders enable row level security;
alter table public.testimonies enable row level security;
alter table public.prayer_requests enable row level security;
alter table public.contact_messages enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Profiles: people see their own; super admins see and manage all.
drop policy if exists "profiles self read" on public.profiles;
create policy "profiles self read" on public.profiles for select
  using (id = auth.uid() or public.is_super_admin());
-- Anyone may edit their own profile (e.g. display name) but never their own role.
drop policy if exists "profiles self update" on public.profiles;
create policy "profiles self update" on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid() and role is not distinct from public.current_app_role());
drop policy if exists "profiles super admin update" on public.profiles;
create policy "profiles super admin update" on public.profiles for update
  using (public.is_super_admin()) with check (public.is_super_admin());

-- Settings: public read, admin update.
drop policy if exists "settings public read" on public.site_settings;
create policy "settings public read" on public.site_settings for select using (true);
drop policy if exists "settings admin update" on public.site_settings;
create policy "settings admin update" on public.site_settings for update
  using (public.is_admin()) with check (public.is_admin());

-- Published content: anyone reads published rows; staff manage everything.
do $$
declare t text;
begin
  foreach t in array array['events','sermons','gallery_images','ministries','leaders'] loop
    execute format('drop policy if exists "%1$s public read" on public.%1$s', t);
    execute format('create policy "%1$s public read" on public.%1$s for select using (published or public.is_staff())', t);
    execute format('drop policy if exists "%1$s staff write" on public.%1$s', t);
    execute format('create policy "%1$s staff write" on public.%1$s for all using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;

drop policy if exists "announcements public read" on public.announcements;
create policy "announcements public read" on public.announcements for select using (
  public.is_staff() or (
    published
    and (starts_at is null or starts_at <= now())
    and (ends_at is null or ends_at > now())
  )
);
drop policy if exists "announcements staff write" on public.announcements;
create policy "announcements staff write" on public.announcements for all
  using (public.is_staff()) with check (public.is_staff());

-- Event registrations: visitors may register for open, upcoming events only.
drop policy if exists "registrations public insert" on public.event_registrations;
create policy "registrations public insert" on public.event_registrations for insert
  with check (exists (
    select 1 from public.events e
    where e.id = event_id and e.published and e.registration_enabled
      and coalesce(e.end_date, e.start_date) >= (now() at time zone 'Africa/Lagos')::date
  ));
drop policy if exists "registrations staff read" on public.event_registrations;
create policy "registrations staff read" on public.event_registrations for select using (public.is_staff());
drop policy if exists "registrations staff delete" on public.event_registrations;
create policy "registrations staff delete" on public.event_registrations for delete using (public.is_staff());

-- Testimonies: visitors submit (always pending); approved ones are public.
drop policy if exists "testimonies public insert" on public.testimonies;
create policy "testimonies public insert" on public.testimonies for insert
  with check (status = 'pending' and featured = false and image_url is null
              and reviewed_at is null and reviewed_by is null);
drop policy if exists "testimonies public read" on public.testimonies;
create policy "testimonies public read" on public.testimonies for select
  using (status = 'approved' or public.is_staff());
drop policy if exists "testimonies staff update" on public.testimonies;
create policy "testimonies staff update" on public.testimonies for update
  using (public.is_staff()) with check (public.is_staff());
drop policy if exists "testimonies staff delete" on public.testimonies;
create policy "testimonies staff delete" on public.testimonies for delete using (public.is_staff());

-- Prayer requests: confidential. Visitors submit; only admins can read.
drop policy if exists "prayer public insert" on public.prayer_requests;
create policy "prayer public insert" on public.prayer_requests for insert
  with check (status = 'new' and notes is null);
drop policy if exists "prayer admin all" on public.prayer_requests;
create policy "prayer admin all" on public.prayer_requests for all
  using (public.is_admin()) with check (public.is_admin());

-- Contact messages: visitors submit; admins manage.
drop policy if exists "contact public insert" on public.contact_messages;
create policy "contact public insert" on public.contact_messages for insert
  with check (status = 'new');
drop policy if exists "contact admin all" on public.contact_messages;
create policy "contact admin all" on public.contact_messages for all
  using (public.is_admin()) with check (public.is_admin());

-- Newsletter: visitors subscribe; admins read/remove.
drop policy if exists "newsletter public insert" on public.newsletter_subscribers;
create policy "newsletter public insert" on public.newsletter_subscribers for insert with check (true);
drop policy if exists "newsletter admin all" on public.newsletter_subscribers;
create policy "newsletter admin all" on public.newsletter_subscribers for all
  using (public.is_admin()) with check (public.is_admin());

-- Visitors (anon) never get UPDATE/DELETE, and never read submissions.
grant usage on schema public to anon, authenticated;
grant select on public.site_settings, public.announcements, public.events, public.sermons,
  public.gallery_images, public.ministries, public.leaders, public.testimonies to anon, authenticated;
grant insert on public.event_registrations, public.testimonies, public.prayer_requests,
  public.contact_messages, public.newsletter_subscribers to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- ---------------------------------------------------------------------
-- Storage
-- ---------------------------------------------------------------------
-- media       : public files uploaded by staff (flyers, gallery, audio, photos)
-- submissions : private images attached to testimonies by visitors
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('media', 'media', true, 52428800,
    array['image/jpeg','image/png','image/webp','image/gif','image/avif',
          'audio/mpeg','audio/mp4','audio/x-m4a','audio/aac','audio/wav','audio/ogg','application/pdf']),
  ('submissions', 'submissions', false, 5242880,
    array['image/jpeg','image/png','image/webp'])
on conflict (id) do update set
  public = excluded.public,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "media public read" on storage.objects;
create policy "media public read" on storage.objects for select using (bucket_id = 'media');
drop policy if exists "media staff insert" on storage.objects;
create policy "media staff insert" on storage.objects for insert
  with check (bucket_id = 'media' and public.is_staff());
drop policy if exists "media staff update" on storage.objects;
create policy "media staff update" on storage.objects for update
  using (bucket_id = 'media' and public.is_staff());
drop policy if exists "media staff delete" on storage.objects;
create policy "media staff delete" on storage.objects for delete
  using (bucket_id = 'media' and public.is_staff());

drop policy if exists "submissions public insert" on storage.objects;
create policy "submissions public insert" on storage.objects for insert
  with check (bucket_id = 'submissions' and (storage.foldername(name))[1] = 'testimonies');
drop policy if exists "submissions staff read" on storage.objects;
create policy "submissions staff read" on storage.objects for select
  using (bucket_id = 'submissions' and public.is_staff());
drop policy if exists "submissions staff delete" on storage.objects;
create policy "submissions staff delete" on storage.objects for delete
  using (bucket_id = 'submissions' and public.is_staff());
