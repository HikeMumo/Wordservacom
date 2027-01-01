-- WORLDSERVA GameZone initial schema
create extension if not exists pgcrypto;
create table if not exists public.worldserva_gamezone_tournaments (
  id uuid primary key default gen_random_uuid(),
  title text not null check (char_length(title) between 2 and 100),
  game text not null check (char_length(game) between 2 and 80),
  badge text not null default '🏆',
  player_limit integer check (player_limit is null or player_limit > 0),
  created_at timestamptz not null default now()
);
create table if not exists public.worldserva_gamezone_teams (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (char_length(name) between 2 and 60),
  points integer not null default 0,
  color text not null default '#D6C29A' check (color ~ '^#[0-9A-Fa-f]{6}$')
);
create table if not exists public.worldserva_gamezone_registrations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  player_name text not null check (char_length(player_name) between 2 and 60),
  team_name text not null check (char_length(team_name) between 2 and 60),
  tournament_id uuid not null references public.worldserva_gamezone_tournaments(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.worldserva_gamezone_matches (
  id uuid primary key default gen_random_uuid(),
  home_team text not null,
  away_team text not null,
  home_score integer not null default 0 check (home_score >= 0),
  away_score integer not null default 0 check (away_score >= 0),
  status text not null default 'scheduled' check (status in ('scheduled','live','finished')),
  starts_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.worldserva_gamezone_tournaments enable row level security;
alter table public.worldserva_gamezone_teams enable row level security;
alter table public.worldserva_gamezone_registrations enable row level security;
alter table public.worldserva_gamezone_matches enable row level security;
drop policy if exists "GameZone signed-in read tournaments" on public.worldserva_gamezone_tournaments;
create policy "GameZone signed-in read tournaments" on public.worldserva_gamezone_tournaments for select to authenticated using (true);
drop policy if exists "GameZone signed-in read teams" on public.worldserva_gamezone_teams;
create policy "GameZone signed-in read teams" on public.worldserva_gamezone_teams for select to authenticated using (true);
drop policy if exists "GameZone read own registrations" on public.worldserva_gamezone_registrations;
create policy "GameZone read own registrations" on public.worldserva_gamezone_registrations for select to authenticated using (true);
drop policy if exists "GameZone create own registration" on public.worldserva_gamezone_registrations;
create policy "GameZone create own registration" on public.worldserva_gamezone_registrations for insert to authenticated with check (user_id = auth.uid());
drop policy if exists "GameZone signed-in read matches" on public.worldserva_gamezone_matches;
create policy "GameZone signed-in read matches" on public.worldserva_gamezone_matches for select to authenticated using (true);
grant select on public.worldserva_gamezone_tournaments, public.worldserva_gamezone_teams, public.worldserva_gamezone_matches to authenticated;
grant select, insert on public.worldserva_gamezone_registrations to authenticated;
insert into public.worldserva_gamezone_tournaments (title,game,badge,player_limit)
select 'Battle Arena','FPS Shooter','🔥',128 where not exists(select 1 from public.worldserva_gamezone_tournaments);
insert into public.worldserva_gamezone_tournaments (title,game,badge,player_limit)
select 'Racing Pro Cup','Racing','🏎️',96 where not exists(select 1 from public.worldserva_gamezone_tournaments where title='Racing Pro Cup');
insert into public.worldserva_gamezone_tournaments (title,game,badge,player_limit)
select 'Fantasy Clash','MOBA','⚔️',64 where not exists(select 1 from public.worldserva_gamezone_tournaments where title='Fantasy Clash');
insert into public.worldserva_gamezone_teams(name,points,color) values
('Alpha',1020,'#D6C29A'),('Beta',980,'#b75d56'),('Gamma',940,'#b5a15a'),('Delta',910,'#8d7aa8')
on conflict(name) do nothing;
insert into public.worldserva_gamezone_matches(home_team,away_team,home_score,away_score,status,starts_at)
select 'Alpha','Beta',2,1,'live',now() where not exists(select 1 from public.worldserva_gamezone_matches);
insert into public.worldserva_gamezone_matches(home_team,away_team,status,starts_at)
select 'Gamma','Delta','scheduled',now()+interval '1 hour 30 minutes' where not exists(select 1 from public.worldserva_gamezone_matches where home_team='Gamma' and away_team='Delta');
