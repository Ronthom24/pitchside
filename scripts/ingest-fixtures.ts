/**
 * Scheduled ingestion (GitHub Actions). Pulls fixtures, standings and scorers from football-data.org into Supabase.
 * This is the ONLY code that talks to football-data.org. Never run it casually: the free tier is metered.
 *   npm run ingest                 # all free competitions
 *   npm run ingest -- PL PD        # just these
 *   npm run ingest -- --dry-run    # fetch but do not write
 */
import { FootballDataOrg, FREE_COMPETITIONS } from '../src/lib/football/provider'
import { runIngest, type Sink } from '../src/lib/football/ingest'
import { getServiceClient } from '../src/lib/supabase/server'

// Wrapped in main(): tsx runs this as CommonJS, where top-level await does not compile.
async function main() {
  const key = process.env.FOOTBALL_DATA_API_KEY
  if (!key) { console.error('FOOTBALL_DATA_API_KEY is not set'); process.exit(1) }
  const args = process.argv.slice(2)
  const dry = args.includes('--dry-run')
  const codes = args.filter((a) => !a.startsWith('--'))
  const sb = dry ? null : getServiceClient()

  const sink: Sink = {
    async upsertFixtures(rows) {
      if (!sb) return
      const mapped = rows.map((f) => ({
        id: f.id, competition: f.competition, season: f.season, matchday: f.matchday, stage: f.stage, kickoff: f.kickoff, status: f.status,
        home_id: f.home.id, home_name: f.home.name, away_id: f.away.id, away_name: f.away.name,
        home_goals: f.homeGoals, away_goals: f.awayGoals, winner: f.winner, fetched_at: f.fetchedAt,
      }))
      for (let i = 0; i < mapped.length; i += 200) {
        const { error } = await sb.from('fixtures').upsert(mapped.slice(i, i + 200), { onConflict: 'id' })
        if (error) throw new Error(error.message)
      }
    },
    async upsertStandings(code, season, rows) {
      if (!sb) return
      const { error } = await sb.from('standings').upsert({ competition: code, season, table_rows: rows, fetched_at: new Date().toISOString() })
      if (error) throw new Error(error.message)
    },
    async upsertScorers(code, season, rows) {
      if (!sb) return
      const { error } = await sb.from('scorers').upsert({ competition: code, season, rows, fetched_at: new Date().toISOString() })
      if (error) throw new Error(error.message)
    },
  }

  const reports = await runIngest(new FootballDataOrg(key), sink, codes.length ? codes : FREE_COMPETITIONS)
  for (const r of reports) console.log(`${r.code}: ${r.fixtures} fixtures, ${r.standings} table rows, ${r.scorers} scorers${r.errors.length ? ' | ERRORS ' + r.errors.join('; ') : ''}`)
  if (reports.every((r) => r.errors.length)) process.exit(1)
}

main().catch((e) => { console.error(e); process.exit(1) })
