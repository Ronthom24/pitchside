# Pitchside v2: full rebuild brief

Paste this whole file as the first message of a new chat opened in `C:\Users\Ronni\Desktop\pitchside-site`.

---

I'm Ronnie. We are doing a **complete reset and rebuild of Pitchside** into a professional football product that I could genuinely deploy, not a spare-time site. Work through ALL phases below in order, then we fix holes afterwards. Do not stop for approval between phases; stop only for things only I can do (creating accounts, pasting keys) or hard-to-reverse actions.

## Product
**FotMob tells you what happened. Pitchside tells you why.** It starts as the on-ramp for people new to football, but it must keep people after the basics. Beginner path = "Season 1", not the whole app. Levels: Newcomer -> Fan -> Student of the game -> Analyst. We do NOT compete on live scores or coverage.

## Features (build all)
1. **Onboarding (60 s):** a few questions -> personal learning path + club shortlist (reuse the existing Find Your Club logic).
2. **Learning path:** the 32 lessons as a structured curriculum with levels, short interactive explainers (offside simulator, tactic animations that end in a goal, landscape pitches), quizzes, progress, streaks, continue-where-you-left-off, synced via accounts.
3. **My Club:** follow clubs and players; feed of what's coming and what it means.
4. **Match companion (not scores):** for real upcoming fixtures, a primer (why it matters, players to watch, what to look for tactically, jargon linked to the glossary), plus context pages (title race / relegation in plain language) and a post-match "what decided it" explainer. Real lineups shown as a formation diagram with roles explained, where data allows.
5. **Habit loops:** daily football puzzle (shareable, text-based, no photos), predict-the-match with friend leagues, Football IQ score, streaks, PWA/web-push match-day notifications (primer before kick-off, recap after).
6. **Evergreen:** "Classic matches explained" (shot maps / pass networks from open event data), "On this day", club histories, glossary, history timeline.
7. **Analyst track:** pressing, build-up play, xG and what advanced numbers mean, roles and scouting, club finance, competition formats.
8. Women's football and ISL are first-class, not afterthoughts. Audience: general English-speaking beginners, India-friendly (ISL clubs surfaced).

## Data honesty (non-negotiable)
- Real football data only; no invented entities. Every fact carries `source` and `as_of`; unverifiable fields stay empty. A validation script in CI blocks missing sources / stale data.
- Free sources only: football-data.org free tier (fixtures, results, standings, scorers, ~12 competitions) + Wikidata/Wikipedia. It has NO xG/shot maps/ratings. For xG/event data use only openly licensed historic data (e.g. StatsBomb open data: **check licence + attribution terms first**) and label it historic.
- No scraping FotMob/Cricbuzz-style sites, no trademarked club crests or photos (we generate kit-pattern badges, keep that).
- **Never call the live football-data API proactively**: metered quota; only when I explicitly say. Test the provider with a fake client.
- Log every data issue found in `docs/DATA_QUALITY.md`.

## Tech direction (my picks; challenge only with a strong reason)
- **Next.js (App Router) + TypeScript**, server-rendered so lessons are indexable; Tailwind; Framer Motion. Postgres (Neon or Supabase free tier; I will create the account and paste the connection string), managed auth, accounts are required now (streaks, predictions).
- Small Python or TS ingestion job for fixtures (scheduled), not a sleeping API server. Free Render instances sleep and gave first visitors an empty page; avoid that architecture.
- Quality bar: Playwright e2e, unit tests, CI (GitHub Actions), error monitoring, privacy-friendly analytics, installable PWA, accessible (keyboard + screen reader), mobile-first (check 375px).
- Reset in the **same repo**: first tag the current state `v1`, move old code to a branch/archive, then rebuild. Repo is `github.com/Ronthom24/pitchside` (private; ask before making public).

## Current state to know about
- v1: Vite + React + TS frontend, FastAPI backend, SQLite seeded on boot. 41 clubs, 39 players, 32 lessons, 54 glossary terms, 46 history events, 11 tactic diagrams. Code and seed data in `backend/app/*_data.py`, `frontend/src/content/`: reuse the content, not the architecture.
- Deployed: frontend https://pitchside-drab.vercel.app (Vercel), backend https://pitchside-2c5l.onrender.com (Render free, Docker). CORS was the last fix pushed (commit 6671bef). Sign-in was removed from v1 via a flag.
- Design taste: hated monogram crests (use kit-pattern shield badges); wants pages that fit one screen where possible (landscape pitches); "story first", lead with headline cards plus context, not data dumps. Actually look at the screen before claiming done.

## Working rules for you
- **Never add a Co-Authored-By trailer** to commits (asked repeatedly). Commit and push to `main` of the pitchside repo as you go; no force-pushes without my explicit OK.
- Don't curl or open the live site to "verify" deploys; push, report, and I check.
- Say what changed, don't claim "fixed" until I have verified it live.
- No unsolicited Artifacts; give summaries in chat.
- Keep README, docs and tests in sync with behaviour (README is a portfolio piece; keep an honest limitations section).
- Don't build things I didn't ask for beyond this brief.

## Phases (do all, in order)
1. **Foundation:** reset repo (tag v1), Next.js app, design system, database + auth, content pipeline + validation, CI.
2. **Learn + My Club:** onboarding, level path, quizzes/progress/streaks, club + player follow.
3. **Match companion:** fixture ingestion, primers, context pages, post-match explainers, lineup diagrams.
4. **Habit loops:** daily puzzle, predictions + friend leagues, Football IQ, notifications.
5. **Analyst track + classic matches + evergreen content.**
6. **Launch polish:** SEO, performance, accessibility, tests, README with screenshots, deploy config. Then give me the deploy steps for the accounts only I can create.

Start by reading `README.md`, `backend/app/seed_data.py` and `frontend/src/content/`, then write a short spec/architecture doc (`docs/SPEC.md`), then begin Phase 1.
