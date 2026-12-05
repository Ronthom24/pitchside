// Loads data/players.ndjson into Supabase (public.player_directory). Needs NEXT_PUBLIC_SUPABASE_URL and
// SUPABASE_SERVICE_ROLE_KEY, and migration 0002 applied. Safe to re-run: upserts by Wikidata id.
//   npx tsx scripts/load-players.ts            # all rows
//   npx tsx scripts/load-players.ts --dry      # parse and count only, no network
import { createReadStream } from 'node:fs'
import { createInterface } from 'node:readline'
import path from 'node:path'
import { getServiceClient } from '../src/lib/supabase/server'

const file = path.resolve(__dirname, '..', 'data', 'players.ndjson')
const dry = process.argv.includes('--dry')
const BATCH = 500

async function main() {
  const db = dry ? null : getServiceClient()
  let batch: Record<string, unknown>[] = []
  let n = 0, bytes = 0
  const flush = async () => {
    if (!batch.length) return
    if (db) {
      const { error } = await db.from('player_directory').upsert(batch, { onConflict: 'wikidata' })
      if (error) throw new Error(`upsert failed after ${n} rows: ${error.message}`)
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
  console.log(`${dry ? 'parsed' : 'loaded'} ${n} players (~${Math.round(bytes / 1e6)} MB of JSON; Supabase free tier holds 500 MB total)`)
}
main().catch((e) => { console.error(e); process.exit(1) })
