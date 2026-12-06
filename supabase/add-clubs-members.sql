-- Club members table — run this in Supabase SQL Editor

create table if not exists public.club_members (
  id          uuid primary key default gen_random_uuid(),
  club_id     uuid not null references public.clubs(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  joined_at   timestamptz default now(),
  unique (club_id, user_id)
);

alter table public.club_members enable row level security;

create policy "Anyone can view club members"
  on public.club_members for select using (true);

create policy "Users can join/leave clubs"
  on public.club_members for all using (auth.uid() = user_id);

-- Add user_id column to clubs so we know who created it
alter table public.clubs add column if not exists user_id uuid references auth.users(id) on delete set null;
