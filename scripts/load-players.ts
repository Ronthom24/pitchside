// Loads data/players.ndjson into Supabase (public.player_directory). Needs DATABASE_URL in .env.local
// and migration 0002 applied (npx tsx scripts/db-migrate.ts). Safe to re-run: upserts by Wikidata id.
//   npx tsx scripts/load-players.ts            # all rows
//   npx tsx scripts/load-players.ts --dry      # parse and count only, no network
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import path from 'node:path'
import { Client } from 'pg'

try { process.loadEnvFile(path.resolve(__dirname, '..', '.env.local')) } catch {}

const file = path.resolve(__dirname, '..', 'data', process.argv.includes('--all') ? 'players.ndjson' : 'players.top.ndjson')
const dry = process.argv.includes('--dry')
const BATCH = 500

async function main() {
  const db = dry ? null : new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
  await db?.connect()
  let batch: Record<string, unknown>[] = []
  let n = 0, bytes = 0
  const flush = async () => {
    if (!batch.length) return
    if (db) {
      await db.query(`insert into public.player_directory (wikidata, slug, name, birth_date, death_date, gender, nationalities, positions, status, status_basis, current_club, current_club_wikidata, career, national_teams, sitelinks, as_of)
        select wikidata, slug, name, birth_date, death_date, gender, nationalities, positions, status, status_basis, current_club, current_club_wikidata, career, national_teams, sitelinks, as_of
        from jsonb_populate_recordset(null::public.player_directory, $1::jsonb)
        on conflict (wikidata) do update set slug = excluded.slug, name = excluded.name, birth_date = excluded.birth_date, death_date = excluded.death_date, gender = excluded.gender,
          nationalities = excluded.nationalities, positions = excluded.positions, status = excluded.status, status_basis = excluded.status_basis, current_club = excluded.current_club,
          current_club_wikidata = excluded.current_club_wikidata, career = excluded.career, national_teams = excluded.national_teams, sitelinks = excluded.sitelinks, as_of = excluded.as_of`, [JSON.stringify(batch)])
    }
    n += batch.length; batch = []
    if (n % 10000 === 0) console.log(`${n} rows`)
  }
  for await (const line of createInterface({ input: createReadStream(file, 'utf8') })) {
    if (!line.trim()) continue
    bytes += line.length
    batch.push(JSON.parse(line))
    if (batch.length >= BATCH) await flush()
  }
  await flush()
  await db?.end()
  console.log(`${dry ? 'parsed' : 'loaded'} ${n} players (~${Math.round(bytes / 1e6)} MB of JSON; Supabase free tier holds 500 MB total)`)
}
main().catch((e) => { console.error(e); process.exit(1) })
