/** Scheduled job: send match-day primers (30 min-3 h before kick-off) and recaps (after full time) to opted-in followers. */
import webpush from 'web-push'
import { getServiceClient } from '../src/lib/supabase/server'
import { planNotifications, type Sub } from '../src/lib/football/notify'
import type { Fixture, StandingRow, Scorer } from '../src/lib/football/types'

// Wrapped in main(): tsx runs this as CommonJS, where top-level await does not compile.
async function main() {
  const pub = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY, priv = process.env.VAPID_PRIVATE_KEY
  if (!pub || !priv) { console.error('VAPID keys are not set'); process.exit(1) }
  webpush.setVapidDetails(process.env.VAPID_SUBJECT ?? 'mailto:admin@example.com', pub, priv)
  const sb = getServiceClient()
  const now = new Date()

  const { data: fx } = await sb.from('fixtures').select('*').gte('kickoff', new Date(now.getTime() - 9 * 3_600_000).toISOString()).lte('kickoff', new Date(now.getTime() + 4 * 3_600_000).toISOString())
  const fixtures: Fixture[] = (fx ?? []).map((r: any) => ({ id: r.id, competition: r.competition, season: r.season, matchday: r.matchday, stage: r.stage, kickoff: r.kickoff, status: r.status,
    home: { id: r.home_id, name: r.home_name }, away: { id: r.away_id, name: r.away_name }, homeGoals: r.home_goals, awayGoals: r.away_goals, winner: r.winner, lineups: r.lineups, detail: r.detail, fetchedAt: r.fetched_at }))
  if (!fixtures.length) { console.log('no fixtures in window'); process.exit(0) }

  const { data: subRows } = await sb.from('push_subscriptions').select('user_id, endpoint, keys, follows')
  const subs: Sub[] = (subRows ?? []).map((r: any) => ({ userId: r.user_id, endpoint: r.endpoint, keys: r.keys, follows: r.follows ?? [] }))
  const comps = [...new Set(fixtures.map((f) => f.competition))]
  const tables: Record<string, { rows: StandingRow[]; fetchedAt: string }> = {}, scorers: Record<string, Scorer[]> = {}
  for (const c of comps) {
    const { data: s } = await sb.from('standings').select('table_rows, fetched_at').eq('competition', c).order('season', { ascending: false }).limit(1).maybeSingle()
    if (s) tables[c] = { rows: s.table_rows, fetchedAt: s.fetched_at }
    const { data: sc } = await sb.from('scorers').select('rows').eq('competition', c).order('season', { ascending: false }).limit(1).maybeSingle()
    if (sc) scorers[c] = sc.rows
  }
  const { data: log } = await sb.from('notification_log').select('fixture_id, kind, user_id').in('fixture_id', fixtures.map((f) => f.id))
  const logged = new Set((log ?? []).map((l: any) => `${l.fixture_id}:${l.kind}:${l.user_id}`))

  const plans = planNotifications({ fixtures, subs, logged, now, tables, scorers })
  let sent = 0, gone = 0
  for (const p of plans) {
    try {
      await webpush.sendNotification({ endpoint: p.endpoint, keys: p.keys as any }, JSON.stringify(p.payload))
      await sb.from('notification_log').insert({ fixture_id: p.fixtureId, kind: p.kind, user_id: p.userId })
      sent++
    } catch (e: any) {
      if (e.statusCode === 404 || e.statusCode === 410) { await sb.from('push_subscriptions').delete().eq('endpoint', p.endpoint); gone++ } else console.error('push failed', e.statusCode ?? e.message)
    }
  }
  console.log(`notifications: ${plans.length} planned, ${sent} sent, ${gone} subscriptions removed`)
}

main().catch((e) => { console.error(e); process.exit(1) })
