# Pitchside v2: spec and architecture

> Football, explained: the why behind every match, club and player.

Pitchside is the on-ramp to football for people who are new to it, and a reason to stay once the basics are done.
We do not compete on live scores or coverage. We compete on explanation.

## 1. Audience and levels

General English-speaking beginners; India-friendly (ISL clubs surfaced first-class, women's football first-class).

| Level | Meaning | Content |
|---|---|---|
| Newcomer | "What is going on?" | basics lessons (8) |
| Fan | "I follow it, I want the rules and the shape of the sport" | rules (8) + how leagues, cups, Europe and international football work (5) |
| Student of the game | "Why did they play like that?" | tactics (8), transfers, club culture |
| Analyst | "Show me the numbers" | xG, pressing metrics, build-up, roles and scouting, club finance, competition formats |

Newcomer + Fan together are **Season 1**, the beginner path. Season 2 (Student) and Season 3 (Analyst) keep people after it.

## 2. Product surface

| Area | Route | Notes |
|---|---|---|
| Onboarding | `/start` | 60 seconds, five questions, produces a learning path and club shortlist (reuses v1 Find Your Club scoring) |
| Learn | `/learn`, `/learn/[lesson]` | server-rendered lessons, quizzes, progress, streak, "continue" |
| My Club | `/me` | followed clubs and players; what is coming and what it means |
| Match companion | `/matches`, `/matches/[id]` | primer before, "what decided it" after, formation diagram when lineups exist |
| Context | `/context/[competition]` | title race / relegation fight in plain language, computed from standings |
| Daily puzzle | `/daily` | text-only, shareable |
| Predict | `/predict`, `/predict/leagues` | predictions and friend leagues |
| Football IQ | on `/me` | derived score, see section 6 |
| Classics | `/classics`, `/classics/[id]` | historic matches from openly licensed event data |
| On this day | `/today` | from the verified history table |
| Reference | `/clubs`, `/players`, `/glossary`, `/history`, `/tactics`, `/positions`, `/formations`, `/competitions` | carried over from v1 |

## 3. Architecture

```mermaid
flowchart LR
  subgraph Build/ISR
    C[content/*.json + zod validation]
  end
  subgraph Vercel
    N[Next.js App Router, RSC]
    API[route handlers: push, predictions, cron]
  end
  subgraph Supabase
    A[Auth]
    P[(Postgres + RLS)]
  end
  GH[GitHub Actions cron: ingest-fixtures] -->|service role, upsert| P
  FD[football-data.org free tier] --> GH
  N --> C
  N -->|server client, user JWT| P
  N --> A
  B[Browser + service worker] --> N
  API -->|web-push, VAPID| B
```

- **No sleeping API server.** Pages are rendered by Next on Vercel. Fixtures are fetched by a scheduled GitHub Actions
  job into Postgres. The web app only ever reads the database, so a visitor never waits for an upstream API.
- **Content is code.** Lessons, glossary, clubs, players, history live as validated JSON in `content/` and are rendered
  at build time. They are indexable and need no database to display.
- **State needs accounts.** Progress, follows, streaks, predictions and leagues live in Postgres behind Row Level Security.
- **Guest mode.** Before sign-in, progress and follows are kept in `localStorage` through the same `Store` interface the
  Supabase store implements. On sign-in the guest state is merged up (max progress, union of follows). This keeps the
  first minute friction-free and makes the app testable without an account.
- **Auth: Supabase Auth** (email magic link, optional Google). One account provides database and auth on the free tier.
  This is the managed-auth pick; Neon would need a separate auth vendor.
- **Notifications:** Web Push (VAPID), subscriptions stored per user; a scheduled job sends the pre-match primer and
  post-match recap.
- **Observability:** Sentry (optional by env), Plausible (cookie-less, optional by env).

## 4. Data honesty

1. Real data only. No invented entities. Every record in `content/` has `source` and `as_of`; unverifiable fields are
   `null`. `npm run content:check` fails CI on a missing source, malformed date, broken cross-reference, or on `as_of`
   older than the staleness limit for volatile collections (current club, manager, squad facts).
2. Free sources only: football-data.org (free tier) for fixtures, results, standings, scorers; Wikidata / Wikipedia
   for reference facts; StatsBomb Open Data for historic event data (licence section below).
3. football-data.org has no xG, shot maps or ratings, so none are shown for current matches. xG appears only on
   Classics, from open historic data, labelled as historic.
4. No scraping of any site. No club crests or photos: badges are generated kit-pattern shields.
5. **The live football-data API is never called during development or CI builds** except when the owner asks. The
   provider is tested with a fake client; ingestion runs only from the scheduled workflow with the owner's key.
6. Every data issue found goes in `docs/DATA_QUALITY.md`.

### StatsBomb Open Data
Licence: free to use with attribution, for non-commercial and commercial use alike, subject to StatsBomb's data-use
terms (credit "StatsBomb" and show their logo/credit where the data is used). The full text is stored with the derived
data in `content/classics/LICENSE.statsbomb.md` and the credit is shown on every Classics page. Data is labelled
"historic". See `docs/DATA_QUALITY.md` for what was checked.

## 5. Data model (Postgres)

Implemented in `supabase/migrations/0001_init.sql`.

`profiles` (user_id, display_name, `state` jsonb): the whole user state (progress, follows, activity days, daily results, onboarding) in one document, the same shape as the guest `localStorage` state. Streaks and Football IQ are derived, never stored. Sign-in merges guest state with `mergeStates` (max progress, union of follows); sync is debounced.
`fixtures` (id, competition, season, matchday, kickoff, home, away, status, score, `lineups` jsonb, `detail` jsonb, source, fetched_at)
`standings` (competition, season, table jsonb, source, fetched_at), `scorers` (competition, season, rows, source, fetched_at)
`predictions` (user_id, fixture_id, home_goals, away_goals, points): insert and update allowed only before kickoff (RLS)
`leagues` (id, code, name, owner), `league_members` (league_id, user_id, nickname); RPCs `join_league(code, nickname)` and `league_table(league)`
`push_subscriptions` (user_id, endpoint, keys jsonb), `notification_log` (dedupes sends)
RLS on every table: a user reads and writes only their own rows; league members can read each other's scores through `league_table`; fixtures, standings and scorers are public-read and service-role-write.

A single jsonb state document was chosen over `lesson_progress` / `activity_days` / `follows` tables because the app is offline-first and the same merge logic runs for guests and signed-in users. The cost is that cross-user queries on progress (leaderboards by lessons done) are not possible without a later migration.

## 6. Football IQ
A transparent 0-1000 score: lessons completed (weighted by track), best quiz scores, daily-puzzle solves, and
prediction accuracy (points per prediction, capped). The formula is shown in the UI and unit-tested.

## 7. Match companion without invented insight
Primers are assembled deterministically from facts we hold, never free-written by a model at request time:
- **Why it matters:** standings positions and gaps, points per game, relegation/title/Europe zones computed from the table.
- **Players to watch:** our curated players for those clubs, plus top scorers from the free scorers endpoint.
- **What to look for:** each club's documented style and typical formation, linked to glossary terms and lessons.
- **After the match:** "what decided it" from the score, standings movement and a rule-based reading (e.g. a late
  winner, a red card if the free feed reports bookings, who now leads). Anything the free feed does not supply is not claimed.
- **Lineup diagram:** drawn from lineup data when the feed supplies it; otherwise the club's typical formation, labelled as typical.

## 8. Quality bar
Vitest unit tests (scoring, streaks, IQ, puzzle, primer, provider with fake client, content validation), Playwright e2e
(onboarding, a lesson + quiz, follow, daily puzzle, 375px layout), GitHub Actions CI (lint, types, content check, unit, build, e2e),
accessibility (skip link, labelled controls, keyboard operable diagrams, reduced motion), installable PWA, mobile-first at 375px.

## 9. Phases
1 Foundation · 2 Learn + My Club · 3 Match companion · 4 Habit loops · 5 Analyst, classics, evergreen · 6 Launch polish.
Known limitations are tracked honestly in the README.
