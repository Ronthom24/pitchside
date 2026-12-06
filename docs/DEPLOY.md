# Deploying Pitchside

Everything below needs an account only the owner can create. The code never needs a paid plan: Supabase free, Vercel hobby, GitHub Actions free minutes, football-data.org free tier.

The site works without any of this (guest mode), so you can deploy to Vercel first and add the rest step by step.

## 1. Supabase (accounts, database)

1. Create a project at supabase.com (free tier).
2. SQL editor: paste and run `supabase/migrations/0001_init.sql`, then `supabase/migrations/0002_player_directory.sql`.
3. Authentication → URL configuration: set **Site URL** to your production URL and add `https://<your-domain>/auth/callback` (and `http://localhost:3100/auth/callback` for local) to Redirect URLs.
4. Project settings → API: copy the project URL, the `anon` key and the `service_role` key.
   The service-role key is server-only. It goes into GitHub secrets only, never into Vercel client variables.

## 2. football-data.org

Register for a free key at football-data.org. It is used only by the scheduled ingest workflow. The free tier is rate limited (10 requests per minute); the ingest job waits 6.5 s between calls and retries on 429.

## 3. VAPID keys (web push)

```powershell
npx web-push generate-vapid-keys
```

Keep the private key secret. `VAPID_SUBJECT` is a `mailto:` address you control.

## 4. Vercel

1. Import `Ronthom24/pitchside` into Vercel (framework: Next.js, no build overrides).
2. Environment variables (Production and Preview):

| Variable | Value |
|---|---|
| `NEXT_PUBLIC_SITE_URL` | your production URL, no trailing slash |
| `NEXT_PUBLIC_SUPABASE_URL` | from step 1 |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | from step 1 |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | from step 3 |
| `NEXT_PUBLIC_SENTRY_DSN` | optional |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | optional, e.g. `pitchside.example` |

Do **not** set `PITCHSIDE_FAKE_DATA` in production.

## 5. GitHub Actions secrets

Repository → Settings → Secrets and variables → Actions:

`FOOTBALL_DATA_API_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `NEXT_PUBLIC_VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, `VAPID_SUBJECT`.

Then run the **ingest** workflow once by hand (Actions → ingest → Run workflow) and check the log. It then runs every 3 hours; `matchday` runs every 30 minutes to score predictions and send notifications.

## 5b. Load the player directory (one-off)

With `DATABASE_URL` in `.env.local`:

```powershell
npx tsx scripts/db-migrate.ts                # applies supabase/migrations over DATABASE_URL
npx tsx scripts/import-wikidata-players.ts   # hours; resumable; writes data/players.ndjson (all ~186k)
npx tsx scripts/filter-players.ts            # keeps tier 1/2 league players -> data/players.top.ndjson (~98k)
npx tsx scripts/load-players.ts              # upserts the filtered file (add --all for every player)
```

`DATABASE_URL` is the Supabase **session pooler** connection string (Project settings → Database); the direct host is IPv6-only and fails on many networks. It goes in `.env.local` only.

Watch Supabase → Database → size; the free tier holds 500 MB.

## 6. Before it is public

- Add the StatsBomb logo as `public/statsbomb-logo.png` (required by their terms) and read their open-data user agreement PDF once (DQ-014).
- Re-verify the 2025-26 facts in `content/` that you care about (DQ-005) and bump `as_of`.
- Sign in with a real email on the deployed site and check: progress syncs, a prediction saves and locks at kick-off, a league can be created and joined, push permission works on a phone.
- If anything misbehaves, `docs/DATA_QUALITY.md` is where data problems are logged; code problems are most likely in the account paths (see README → Limitations).
