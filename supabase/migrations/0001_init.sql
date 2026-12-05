-- Pitchside v2 schema. Run in the Supabase SQL editor (or `supabase db push`).
-- Every user table has Row Level Security. Content (clubs, lessons...) is NOT in the database: it ships as validated JSON.

create table if not exists public.profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text,
  state jsonb not null default '{}'::jsonb,   -- progress, follows, onboarding, activity, daily (merge is client-side, conflict-free)
  updated_at timestamptz not null default now()
);

create table if not exists public.fixtures (
  id bigint primary key,                       -- football-data.org match id
  competition text not null,                   -- e.g. 'PL'
  season int not null,
  matchday int,
  stage text,
  kickoff timestamptz not null,
  status text not null,                        -- SCHEDULED | TIMED | IN_PLAY | PAUSED | FINISHED | POSTPONED ...
  home_id bigint, home_name text not null, home_crest text,
  away_id bigint, away_name text not null, away_crest text,
  home_goals int, away_goals int,
  winner text,
  lineups jsonb,                               -- null unless the feed supplies it
  detail jsonb,                                -- goals with minutes, red cards: null unless supplied
  source text not null default 'football-data.org',
  fetched_at timestamptz not null default now()
);
create index if not exists fixtures_kickoff_idx on public.fixtures (kickoff);
create index if not exists fixtures_comp_idx on public.fixtures (competition, season);

create table if not exists public.standings (
  competition text not null,
  season int not null,
  table_rows jsonb not null,
  source text not null default 'football-data.org',
  fetched_at timestamptz not null default now(),
  primary key (competition, season)
);

create table if not exists public.scorers (
  competition text not null,
  season int not null,
  rows jsonb not null,
  source text not null default 'football-data.org',
  fetched_at timestamptz not null default now(),
  primary key (competition, season)
);

create table if not exists public.predictions (
  user_id uuid not null references auth.users(id) on delete cascade,
  fixture_id bigint not null references public.fixtures(id) on delete cascade,
  home_goals int not null check (home_goals between 0 and 20),
  away_goals int not null check (away_goals between 0 and 20),
  points int,                                  -- filled by the scoring job after full time
  created_at timestamptz not null default now(),
  primary key (user_id, fixture_id)
);

create table if not exists public.leagues (
  id uuid primary key default gen_random_uuid(),
  code text not null unique default upper(substr(md5(random()::text), 1, 6)),
  name text not null check (char_length(name) between 2 and 40),
  owner uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
create table if not exists public.league_members (
  league_id uuid not null references public.leagues(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  nickname text not null check (char_length(nickname) between 2 and 24),
  joined_at timestamptz not null default now(),
  primary key (league_id, user_id)
);

create table if not exists public.push_subscriptions (
  user_id uuid not null references auth.users(id) on delete cascade,
  endpoint text not null,
  keys jsonb not null,
  follows jsonb not null default '[]'::jsonb,  -- club ids, mirrored so the job needs no JSON-state parsing
  created_at timestamptz not null default now(),
  primary key (user_id, endpoint)
);

create table if not exists public.notification_log (
  fixture_id bigint not null,
  kind text not null,                          -- 'primer' | 'recap'
  user_id uuid not null,
  sent_at timestamptz not null default now(),
  primary key (fixture_id, kind, user_id)
);

-- ---------- RLS ----------
alter table public.profiles enable row level security;
alter table public.fixtures enable row level security;
alter table public.standings enable row level security;
alter table public.scorers enable row level security;
alter table public.predictions enable row level security;
alter table public.leagues enable row level security;
alter table public.league_members enable row level security;
alter table public.push_subscriptions enable row level security;
alter table public.notification_log enable row level security;

create policy "own profile" on public.profiles for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "public read fixtures" on public.fixtures for select using (true);
create policy "public read standings" on public.standings for select using (true);
create policy "public read scorers" on public.scorers for select using (true);
-- writes to fixtures/standings/scorers use the service role (bypasses RLS)

-- Membership helper (security definer avoids recursive policy evaluation)
create or replace function public.is_league_member(l uuid) returns boolean
language sql security definer set search_path = public stable as
$$ select exists (select 1 from public.league_members m where m.league_id = l and m.user_id = auth.uid()) $$;

create policy "own predictions read" on public.predictions for select using (auth.uid() = user_id);
create policy "own predictions insert" on public.predictions for insert with check (
  auth.uid() = user_id and exists (select 1 from public.fixtures f where f.id = fixture_id and f.kickoff > now())
);
create policy "own predictions update" on public.predictions for update using (
  auth.uid() = user_id and exists (select 1 from public.fixtures f where f.id = fixture_id and f.kickoff > now())
) with check (auth.uid() = user_id and points is null);

create policy "members read league" on public.leagues for select using (owner = auth.uid() or public.is_league_member(id));
create policy "create league" on public.leagues for insert with check (owner = auth.uid());
create policy "members read members" on public.league_members for select using (public.is_league_member(league_id) or user_id = auth.uid());
create policy "join as self" on public.league_members for insert with check (user_id = auth.uid());
create policy "leave" on public.league_members for delete using (user_id = auth.uid());

create policy "own push subs" on public.push_subscriptions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
-- notification_log: service role only (no policies = no client access)

-- Join a league by code without exposing the leagues table to non-members.
create or replace function public.join_league(p_code text, p_nickname text) returns uuid
language plpgsql security definer set search_path = public as $$
declare l uuid;
begin
  select id into l from public.leagues where code = upper(p_code);
  if l is null then raise exception 'No league with that code'; end if;
  insert into public.league_members (league_id, user_id, nickname) values (l, auth.uid(), p_nickname)
    on conflict (league_id, user_id) do update set nickname = excluded.nickname;
  return l;
end $$;

-- League table: members' points from finished fixtures. Only callable for leagues you belong to.
create or replace function public.league_table(p_league uuid)
returns table (user_id uuid, nickname text, points bigint, predictions bigint, exact bigint)
language sql security definer set search_path = public stable as $$
  select m.user_id, m.nickname, coalesce(sum(p.points), 0), count(p.fixture_id), count(*) filter (where p.points = 3)
  from public.league_members m left join public.predictions p on p.user_id = m.user_id and p.points is not null
  where m.league_id = p_league and public.is_league_member(p_league)
  group by m.user_id, m.nickname order by 3 desc, 5 desc, 2
$$;
