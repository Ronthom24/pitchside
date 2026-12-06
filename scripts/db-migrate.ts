// Applies supabase/migrations/*.sql over DATABASE_URL. Skips 0001 if its tables already exist.
//   npx tsx scripts/db-migrate.ts
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { Client } from 'pg'

try { process.loadEnvFile(path.resolve(__dirname, '..', '.env.local')) } catch {}

async function main() {
  if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL missing in .env.local')
  const c = new Client({ connectionString: process.env.DATABASE_URL, ssl: { rejectUnauthorized: false } })
  await c.connect()
  const dir = path.resolve(__dirname, '..', 'supabase', 'migrations')
  for (const f of readdirSync(dir).filter((x) => x.endsWith('.sql')).sort()) {
    if (f.startsWith('0001')) {
      const r = await c.query("select to_regclass('public.profiles') as t")
      if (r.rows[0].t) { console.log(f, 'already applied, skipped'); continue }
    }
    await c.query(readFileSync(path.join(dir, f), 'utf8'))
    console.log(f, 'applied')
  }
  const t = await c.query("select table_name from information_schema.tables where table_schema='public' order by 1")
  console.log('tables:', t.rows.map((x) => x.table_name).join(', '))
  await c.end()
}
main().catch((e) => { console.error(e.message); process.exit(1) })
