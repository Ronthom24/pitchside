# Pitchside

**Football, explained: the why behind every match, club and player.**

Pitchside is the on-ramp to football for people who are new to it, and a reason to stay once the basics are done. It does not compete on live scores or coverage. It competes on explanation: short lessons with interactive explainers, a match companion that says why a fixture matters, a daily puzzle, predictions with friends, and classic matches broken down with open event data.

| Home | Learn | A lesson |
|---|---|---|
| ![Home](docs/screenshots/home.png) | ![Learn path](docs/screenshots/learn.png) | ![Offside lesson](docs/screenshots/lesson-offside.png) |

| A club | Match companion | Daily puzzle |
|---|---|---|
| ![Club page](docs/screenshots/club.png) | ![Matches](docs/screenshots/matches.png) | ![Daily puzzle](docs/screenshots/daily.png) |

The match list above shows synthetic development data (the "TEST DATA" banner is deliberate; see [Data honesty](#data-honesty)).

![A classic match: shot map, passing networks](docs/screenshots/classic.png)

## What is in it

- **Onboarding in 60 seconds** (`/start`): five questions produce a starting level and a shortlist of clubs.
- **Learn** (`/learn`): 39 lessons across four levels. Season 1 (Newcomer + Fan) is the beginner path; Student of the game and Analyst keep people after it. Quizzes, progress, streaks, interactive explainers (an offside simulator, formation and positions explorers).
- **My Club** (`/me`): follow clubs and players; a feed of what is coming and what it means.
- **Every player** (`/players/browse`): about 98,000 footballers from Wikidata who have played for a tier 1 or tier 2 club in the 37 European, Indian, US and Saudi countries covered, active and retired (retired shown as retired), each with a status badge and the reason for it, plus club and international career history. Stored in Supabase because it is too big to ship in the repo.
- **Every club** (`/clubs/all`): about 5,700 more clubs across Europe, India, the United States and Saudi Arabia, listed by country and league with search, from Wikidata. A few dozen are written up in depth; the rest show only the facts Wikidata has.
- **Match companion** (`/matches`, `/context`): a primer before kick-off, a "what decided it" note after, a lineup diagram when the feed has lineups, and a plain-language title-race / relegation context page per competition. All text is rule-based from the table and fixtures, never free-written by a model.
- **Habit loops**: daily puzzle, score predictions with friend leagues (locked at kick-off), Football IQ (a transparent 0-1000 score with its formula shown), and optional web-push.
- **Evergreen and analyst content**: classic matches with shot maps, xG and passing networks (StatsBomb open data, labelled historic), on this day, club histories, glossary (62 terms), history, tactics, positions and formations. Women's football and the ISL are first-class in the content.
- **Installable PWA**, works offline for visited pages, mobile-first (designed at 375px), keyboard operable, reduced-motion aware.

## Design

A "matchday programme" look: warm paper background, heavy ink outlines with hard offset shadows, Bricolage Grotesque headlines, a deep pitch green and a floodlight orange. Tokens live in `src/app/globals.css` (names are historical: `ink` = page and surface tones, `chalk` = text tones, `grass` = accent; the values are the light theme). Anything drawn on a dark pitch or panel carries `.on-dark`, which restores the dark tokens for that subtree.

## Stack

Next.js 16 (App Router, RSC, ISR) and TypeScript, Tailwind v4, Framer Motion. Supabase (Auth with magic links, Postgres with Row Level Security). A scheduled GitHub Actions job ingests fixtures, so no API server sleeps and a visitor never waits on an upstream API. Vitest and Playwright for tests; Sentry and Plausible are optional by environment variable.

```mermaid
flowchart LR
  C[content/*.json + zod validation] --> N[Next.js on Vercel]
  GH[GitHub Actions cron] -->|football-data.org free tier| P[(Supabase Postgres + RLS)]
  N --> P
  N --> A[Supabase Auth]
  B[Browser + service worker] --> N
```

Full architecture and the reasoning behind it: [docs/SPEC.md](docs/SPEC.md).

## Data honesty

- Every record in `content/` carries a `source` and an `as_of` date. Anything we cannot verify is left empty. Blank beats wrong.
- `npm run content:check` runs in CI. It fails on a missing source, a malformed date, a broken cross-reference, or a volatile fact (current club, manager) older than two years, and warns after six months.
- Free sources only: football-data.org free tier, Wikidata and Wikipedia for reference facts, StatsBomb Open Data for historic events. No scraping, no club crests or photos (badges are generated kit-pattern shields).
- The live football-data API is called only by the scheduled ingest job with the owner's key, never during development or CI. The provider is tested against a fake client.
- Every problem found is logged in [docs/DATA_QUALITY.md](docs/DATA_QUALITY.md).
- `PITCHSIDE_FAKE_DATA=1` serves synthetic fixtures (real team names, invented numbers) with a visible banner, for development and end-to-end tests only.

## Run it locally

```bash
npm install
cp .env.example .env.local    # optional: the site works in guest mode without any keys
npm run dev                   # http://localhost:3100
PITCHSIDE_FAKE_DATA=1 npm run dev   # with synthetic fixtures
```

Without Supabase keys the site runs in **guest mode**: progress, follows and streaks live in `localStorage`. Predictions, leagues and push need an account and say so plainly when it is not configured.

| Command | What it does |
|---|---|
| `npm run lint` / `npm run typecheck` | ESLint, TypeScript |
| `npm run content:check` | schema, sources, dates, references, freshness |
| `npm test` | unit tests (Vitest) |
| `npm run e2e` | Playwright on desktop and 375px, including an axe accessibility pass on the main routes |
| `npm run ingest` / `notify` / `score` | the scheduled jobs (need keys; run by GitHub Actions) |
| `npx tsx scripts/build-classics.ts` | re-derive classic-match data from StatsBomb open data |

## Deploy

Step-by-step, including the accounts only the owner can create: [docs/DEPLOY.md](docs/DEPLOY.md).

## Limitations

Stated plainly, because a portfolio piece should not pretend.

- **The account-backed paths are not verified against a live Supabase project.** Sign-in, state sync, predictions, leagues and push are implemented, and the pure logic (merging guest state, scoring, notification selection) is unit-tested, but nothing has been run end to end against a real project yet. The migration is in `supabase/migrations/0001_init.sql`. Expect to fix small things on first deploy.
- **Fixture coverage is narrow.** The free football-data.org tier has no Indian Super League and no women's leagues, so those have content (clubs, players, history) but no fixtures, primers or predictions. See DQ-010.
- **No live scores, no xG for current matches.** The free feed has neither; xG appears only on classic matches, from historic open data.
- **The club directory is Wikidata-thin and uneven** (DQ-019): name, city, founded, league and stadium only, no badges, no follow button, and no players yet.
- **Some club facts are thin.** 37 of 41 clubs have no recorded manager and 26 have no style summary (DQ-002, DQ-003). Pages omit what is missing instead of guessing.
- **Volatile facts are dated 2025-26** and the season has moved on (DQ-005); the freshness check will start failing the build in 2027 unless they are re-verified.
- **Three classic matches only** (2018 and 2022 World Cup finals, Euro 2024 final). The pipeline is general; the selection is small.
- **Primers are rule-based, not insight.** They state positions, gaps, zones and documented styles. They do not predict.
- **Not yet done:** the StatsBomb logo file (`public/statsbomb-logo.png`) must be added by the owner, and their PDF user agreement should be read once by a human (DQ-014). Passing-network labels can crowd on busy teams.
- **Analytics and monitoring are wired but unconfigured** until DSNs are set.

## Credits and licence

Classic-match data: StatsBomb Open Data, used under their terms (credit and logo shown on every classics page; full text in `content/classics/LICENSE.statsbomb.md`). Fixtures: football-data.org. Reference facts: Wikidata and Wikipedia.
