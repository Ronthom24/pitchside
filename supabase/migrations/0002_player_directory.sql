-- Player directory: footballers on Wikidata with 3+ language links who played in a tier 1 or 2 league (~98k), loaded by scripts/load-players.ts.
-- Public read; only the service role writes. Wikidata is CC0.
create extension if not exists pg_trgm;

create table if not exists public.player_directory (
  wikidata text primary key,                    -- e.g. Q615
  slug text not null unique,                    -- lionel-messi-q615
  name text not null,
  birth_date date,
  death_date date,
  gender text check (gender in ('male', 'female')),
  nationalities text[] not null default '{}',   -- country names as Wikidata labels them
  positions text[] not null default '{}',
  status text not null check (status in ('active', 'retired', 'deceased', 'unconfirmed')),
  status_basis text not null,                   -- plain-language reason, shown on the profile
  current_club text,                            -- last open club statement on Wikidata (NOT verified as current)
  current_club_wikidata text,
  career jsonb not null default '[]'::jsonb,    -- [{club, wd, from, to}] clubs, oldest first
  national_teams jsonb not null default '[]'::jsonb, -- [{team, wd, from, to}]
  sitelinks int not null default 0,
  source text not null default 'Wikidata (CC0)',
  as_of date not null,
  squad_verified_at timestamptz                 -- set by the football-data.org squad sync when a current squad confirms the club
);

create index if not exists player_directory_name_trgm on public.player_directory using gin (name gin_trgm_ops);
create index if not exists player_directory_club on public.player_directory (current_club_wikidata);
create index if not exists player_directory_nat on public.player_directory using gin (nationalities);
create index if not exists player_directory_status on public.player_directory (status, sitelinks desc);

alter table public.player_directory enable row level security;
drop policy if exists "public read players" on public.player_directory;
create policy "public read players" on public.player_directory for select using (true);

grant select on public.player_directory to anon, authenticated;
