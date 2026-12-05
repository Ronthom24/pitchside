import { describe, expect, it } from 'vitest'
import { planNotifications, type Sub } from '@/lib/football/notify'
import type { Fixture } from '@/lib/football/types'

const now = new Date('2026-12-05T12:00:00Z')
const fx = (id: number, kickoffOffsetMin: number, status: string, h = 'Arsenal FC', a = 'Manchester City FC', hg: number | null = null, ag: number | null = null): Fixture => ({
  id, competition: 'PL', season: 2026, matchday: 1, stage: null, kickoff: new Date(now.getTime() + kickoffOffsetMin * 60_000).toISOString(), status,
  home: { id: 1, name: h }, away: { id: 2, name: a }, homeGoals: hg, awayGoals: ag, winner: null, lineups: null, detail: null, fetchedAt: 'x' })
const sub = (userId: string, ...follows: string[]): Sub => ({ userId, endpoint: `https://push/${userId}`, keys: {}, follows })
const base = { now, tables: {}, scorers: {} }

describe('notification planning', () => {
  it('sends a primer 30 min to 3 h before kick-off, only to followers', () => {
    const plans = planNotifications({ ...base, fixtures: [fx(1, 90, 'TIMED')], subs: [sub('u1', 'arsenal'), sub('u2', 'chelsea')], logged: new Set() })
    expect(plans.map((p) => p.userId)).toEqual(['u1']); expect(plans[0].kind).toBe('primer'); expect(plans[0].payload.url).toBe('/matches/1')
  })
  it('does not send too early or too late', () => {
    for (const off of [10, 400]) expect(planNotifications({ ...base, fixtures: [fx(1, off, 'TIMED')], subs: [sub('u1', 'arsenal')], logged: new Set() })).toEqual([])
  })
  it('sends a recap after full time and never twice', () => {
    const f = fx(2, -150, 'FINISHED', 'Arsenal FC', 'Manchester City FC', 2, 1)
    const first = planNotifications({ ...base, fixtures: [f], subs: [sub('u1', 'manchester-city')], logged: new Set() })
    expect(first).toHaveLength(1); expect(first[0].kind).toBe('recap'); expect(first[0].payload.title).toContain('Arsenal FC')
    expect(planNotifications({ ...base, fixtures: [f], subs: [sub('u1', 'manchester-city')], logged: new Set(['2:recap:u1']) })).toEqual([])
  })
  it('ignores fixtures between clubs we do not know', () => {
    expect(planNotifications({ ...base, fixtures: [fx(3, 90, 'TIMED', 'Nobody FC', 'Else FC')], subs: [sub('u1', 'arsenal')], logged: new Set() })).toEqual([])
  })
})
