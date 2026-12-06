-- Drive 59 — Full Database Schema
-- Run this in Supabase SQL Editor (supabase.com → project → SQL Editor)

-- Enable UUID extension
create extension if not exists "uuid-ossp";

-- ─── PROFILES ───────────────────────────────────────────────────────────────
create table public.profiles (
  id uuid references auth.users on delete cascade primary key,
  handle text unique not null,
  name text not null default '',
  location text not null default '',
  bio text not null default '',
  avatar_url text not null default '',
  banner_url text not null default '',
  points integer not null default 0,
  events_attended integer not null default 0,
  photos_uploaded integer not null default 0,
  following integer not null default 0,
  followers integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;
create policy "Profiles are viewable by everyone" on public.profiles for select using (true);
create policy "Users can update own profile" on public.profiles for update using (auth.uid() = id);
create policy "Users can insert own profile" on public.profiles for insert with check (auth.uid() = id);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, handle, name)
  values (
    new.id,
    '@' || split_part(new.email, '@', 1),
    split_part(new.email, '@', 1)
  );
  return new;
end;
$$;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─── GARAGE CARS ────────────────────────────────────────────────────────────
create table public.garage_cars (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  year integer not null,
  make text not null default '',
  model text not null default '',
  color text not null default '',
  horsepower text not null default '',
  engine text not null default '',
  transmission text not null default '',
  drivetrain text not null default '',
  weight text not null default '',
  description text not null default '',
  mods text[] not null default '{}',
  photos text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.garage_cars enable row level security;
create policy "Cars are viewable by everyone" on public.garage_cars for select using (true);
create policy "Users can manage own cars" on public.garage_cars for all using (auth.uid() = user_id);

-- ─── EVENTS ─────────────────────────────────────────────────────────────────
create table public.events (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  date date not null,
  time text not null default '',
  location text not null default '',
  lat double precision,
  lng double precision,
  type text not null default 'meetup',
  rsvp integer not null default 0,
  max integer not null default 100,
  organizer text not null default '',
  banner_url text not null default '',
  tags text[] not null default '{}',
  description text not null default '',
  rules text not null default '',
  attire text not null default '',
  vehicle_types text not null default '',
  private boolean not null default false,
  sponsored boolean not null default false,
  sponsor text not null default '',
  created_at timestamptz not null default now()
);
alter table public.events enable row level security;
create policy "Public events viewable by everyone" on public.events for select using (not private or auth.uid() = user_id);
create policy "Users can manage own events" on public.events for all using (auth.uid() = user_id);

-- ─── EVENT RSVPs ────────────────────────────────────────────────────────────
create table public.event_rsvps (
  user_id uuid references public.profiles(id) on delete cascade,
  event_id uuid references public.events(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);
alter table public.event_rsvps enable row level security;
create policy "RSVPs viewable by event owner and self" on public.event_rsvps for select using (auth.uid() = user_id);
create policy "Users can manage own rsvps" on public.event_rsvps for all using (auth.uid() = user_id);

-- ─── RALLIES ────────────────────────────────────────────────────────────────
create table public.rallies (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  date date not null,
  start_location text not null default '',
  end_location text not null default '',
  start_lat double precision,
  start_lng double precision,
  stops text[] not null default '{}',
  description text not null default '',
  banner_url text not null default '',
  max_cars integer not null default 20,
  fundraiser boolean not null default false,
  goal numeric not null default 0,
  raised numeric not null default 0,
  status text not null default 'upcoming',
  created_at timestamptz not null default now()
);
alter table public.rallies enable row level security;
create policy "Rallies viewable by everyone" on public.rallies for select using (true);
create policy "Users can manage own rallies" on public.rallies for all using (auth.uid() = user_id);

-- ─── RALLY MEMBERS ──────────────────────────────────────────────────────────
create table public.rally_members (
  user_id uuid references public.profiles(id) on delete cascade,
  rally_id uuid references public.rallies(id) on delete cascade,
  primary key (user_id, rally_id)
);
alter table public.rally_members enable row level security;
create policy "Rally members viewable by everyone" on public.rally_members for select using (true);
create policy "Users can manage own rally membership" on public.rally_members for all using (auth.uid() = user_id);

-- ─── PHOTO LOCATIONS ────────────────────────────────────────────────────────
create table public.photo_locations (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  lat double precision not null,
  lng double precision not null,
  name text not null,
  description text not null default '',
  cover_url text not null default '',
  tags text[] not null default '{}',
  created_at timestamptz not null default now()
);
alter table public.photo_locations enable row level security;
create policy "Photo locations viewable by everyone" on public.photo_locations for select using (true);
create policy "Users can manage own photo locations" on public.photo_locations for all using (auth.uid() = user_id);

-- ─── PHOTO SUBMISSIONS ──────────────────────────────────────────────────────
create table public.photo_submissions (
  id uuid primary key default uuid_generate_v4(),
  location_id uuid references public.photo_locations(id) on delete cascade not null,
  user_id uuid references public.profiles(id) on delete cascade not null,
  url text not null,
  car text not null default '',
  likes integer not null default 0,
  created_at timestamptz not null default now()
);
alter table public.photo_submissions enable row level security;
create policy "Photo submissions viewable by everyone" on public.photo_submissions for select using (true);
create policy "Users can manage own submissions" on public.photo_submissions for all using (auth.uid() = user_id);

-- ─── CLUBS ──────────────────────────────────────────────────────────────────
create table public.clubs (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  name text not null,
  type text not null default '',
  members integer not null default 1,
  location text not null default '',
  description text not null default '',
  banner_url text not null default '',
  public boolean not null default true,
  fee text not null default 'Free',
  tags text[] not null default '{}',
  rules text not null default '',
  meet_schedule text not null default '',
  admin_handle text not null default '',
  created_at timestamptz not null default now()
);
alter table public.clubs enable row level security;
create policy "Public clubs viewable by everyone" on public.clubs for select using (public or auth.uid() = user_id);
create policy "Users can manage own clubs" on public.clubs for all using (auth.uid() = user_id);

-- ─── MARKET LISTINGS ────────────────────────────────────────────────────────
create table public.market_listings (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references public.profiles(id) on delete cascade not null,
  title text not null,
  price numeric not null default 0,
  category text not null default '',
  condition text not null default '',
  location text not null default '',
  image_url text not null default '',
  description text not null default '',
  compatible_with text not null default '',
  sold boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.market_listings enable row level security;
create policy "Listings viewable by everyone" on public.market_listings for select using (true);
create policy "Users can manage own listings" on public.market_listings for all using (auth.uid() = user_id);

-- ─── SHOPS (auto-imported from Google Places) ───────────────────────────────
create table public.shops (
  id uuid primary key default uuid_generate_v4(),
  google_place_id text unique,
  name text not null,
  type text not null default 'shop',
  lat double precision not null,
  lng double precision not null,
  address text not null default '',
  phone text not null default '',
  website text not null default '',
  rating numeric not null default 0,
  review_count integer not null default 0,
  photo_url text not null default '',
  partner boolean not null default false,
  deal text not null default '',
  verified boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.shops enable row level security;
create policy "Shops viewable by everyone" on public.shops for select using (true);
create policy "Only service role can insert shops" on public.shops for insert with check (false);

-- ─── MESSAGES ───────────────────────────────────────────────────────────────
create table public.conversations (
  id uuid primary key default uuid_generate_v4(),
  user_a uuid references public.profiles(id) on delete cascade not null,
  user_b uuid references public.profiles(id) on delete cascade not null,
  created_at timestamptz not null default now(),
  unique (user_a, user_b)
);
alter table public.conversations enable row level security;
create policy "Users can see own conversations" on public.conversations for select using (auth.uid() = user_a or auth.uid() = user_b);
create policy "Users can create conversations" on public.conversations for insert with check (auth.uid() = user_a or auth.uid() = user_b);

create table public.messages (
  id uuid primary key default uuid_generate_v4(),
  conversation_id uuid references public.conversations(id) on delete cascade not null,
  sender_id uuid references public.profiles(id) on delete cascade not null,
  text text not null,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "Users can see messages in own conversations" on public.messages
  for select using (
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id and (c.user_a = auth.uid() or c.user_b = auth.uid())
    )
  );
create policy "Users can send messages in own conversations" on public.messages
  for insert with check (
    auth.uid() = sender_id and
    exists (
      select 1 from public.conversations c
      where c.id = conversation_id and (c.user_a = auth.uid() or c.user_b = auth.uid())
    )
  );

-- ─── STORAGE BUCKETS ────────────────────────────────────────────────────────
-- Run these separately in Supabase Storage settings or via API:
-- Bucket: "images" — public, 10MB max file size
-- insert into storage.buckets (id, name, public) values ('images', 'images', true);
-- create policy "Anyone can view images" on storage.objects for select using (bucket_id = 'images');
-- create policy "Authenticated users can upload images" on storage.objects for insert with check (bucket_id = 'images' and auth.role() = 'authenticated');
-- create policy "Users can delete own images" on storage.objects for delete using (bucket_id = 'images' and auth.uid()::text = (storage.foldername(name))[1]);
