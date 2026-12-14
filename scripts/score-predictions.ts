/** Scheduled job: award points to predictions for finished fixtures (3 exact, 1 right result). Idempotent. */
import { getServiceClient } from '../src/lib/supabase/server'
import { predictionPoints } from '../src/lib/predictions'

// Wrapped in main(): tsx runs this as CommonJS, where top-level await does not compile.
async function main() {
  const sb = getServiceClient()
  const { data: fin } = await sb.from('fixtures').select('id, home_goals, away_goals').in('status', ['FINISHED', 'AWARDED']).not('home_goals', 'is', null).gte('kickoff', new Date(Date.now() - 30 * 86_400_000).toISOString())
  const byId = new Map((fin ?? []).map((f) => [f.id as number, f]))
  if (!byId.size) { console.log('no finished fixtures'); process.exit(0) }
  const { data: preds } = await sb.from('predictions').select('user_id, fixture_id, home_goals, away_goals').is('points', null).in('fixture_id', [...byId.keys()])
  let n = 0
  for (const p of preds ?? []) {
    const f = byId.get(p.fixture_id)!
    const points = predictionPoints({ home: p.home_goals, away: p.away_goals }, { home: f.home_goals, away: f.away_goals })
    const { error } = await sb.from('predictions').update({ points }).eq('user_id', p.user_id).eq('fixture_id', p.fixture_id)
    if (error) console.error(error.message); else n++
  }
  console.log(`scored ${n} predictions`)
}

main().catch((e) => { console.error(e); process.exit(1) })
