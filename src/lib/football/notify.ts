import { buildPrimer } from './primer'
import { buildRecap } from './postmatch'
import { clubIdForTeam } from './teams'
import { isFinished, isUpcoming, type Fixture, type StandingRow, type Scorer } from './types'

export interface Sub { userId: string; endpoint: string; keys: unknown; follows: string[] }
export interface Plan { fixtureId: number; kind: 'primer' | 'recap'; userId: string; endpoint: string; keys: unknown; payload: { title: string; body: string; url: string; tag: string } }

export const PRIMER_WINDOW_MS = { min: 30 * 60_000, max: 3 * 3_600_000 }   // 30 min to 3 h before kick-off
export const RECAP_WINDOW_MS = 8 * 3_600_000                                   // up to 8 h after kick-off (match ends ~2 h in)

/**
 * Decide who gets which notification. Pure: the job passes in data and a `logged` set ("fixtureId:kind:userId"), so a
 * notification is never sent twice and the whole thing is testable without a network.
 */
export function planNotifications(args: {
  fixtures: Fixture[]; subs: Sub[]; logged: Set<string>; now: Date
  tables: Record<string, { rows: StandingRow[]; fetchedAt: string } | undefined>; scorers: Record<string, Scorer[] | undefined>
}): Plan[] {
  const out: Plan[] = []
  for (const f of args.fixtures) {
    const hc = clubIdForTeam(f.home.name), ac = clubIdForTeam(f.away.name)
    if (!hc && !ac) continue
    const audience = args.subs.filter((s) => (hc && s.follows.includes(hc)) || (ac && s.follows.includes(ac)))
    if (!audience.length) continue
    const dt = new Date(f.kickoff).getTime() - args.now.getTime()
    const table = args.tables[f.competition]
    let plan: { kind: 'primer' | 'recap'; title: string; body: string } | null = null
    if (isUpcoming(f) && dt >= PRIMER_WINDOW_MS.min && dt <= PRIMER_WINDOW_MS.max) {
      const p = buildPrimer(f, table?.rows ?? null, args.scorers[f.competition] ?? null)
      plan = { kind: 'primer', title: `Today: ${f.home.name} v ${f.away.name}`, body: p.why[0] ?? p.headline }
    } else if (isFinished(f) && -dt >= 0 && -dt <= RECAP_WINDOW_MS) {
      const r = buildRecap(f, table?.rows ?? null, table?.fetchedAt ?? null)
      if (r) plan = { kind: 'recap', title: r.headline, body: r.decided[0] ?? 'Full time.' }
    }
    if (!plan) continue
    for (const s of audience) {
      if (args.logged.has(`${f.id}:${plan.kind}:${s.userId}`)) continue
      out.push({ fixtureId: f.id, kind: plan.kind, userId: s.userId, endpoint: s.endpoint, keys: s.keys,
        payload: { title: plan.title, body: plan.body.slice(0, 180), url: `/matches/${f.id}`, tag: `${plan.kind}-${f.id}` } })
    }
  }
  return out
}
