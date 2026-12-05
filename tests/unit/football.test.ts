import { describe, expect, it, vi } from 'vitest'
import { FootballDataOrg, normaliseMatches, normaliseStandings, normaliseScorers, RateLimited, type FootballProvider } from '@/lib/football/provider'
import { runIngest, type Sink } from '@/lib/football/ingest'
import { clubIdForTeam } from '@/lib/football/teams'
import { teamContext, titleStory, relegationStory, tableWithout } from '@/lib/football/standings'
import { buildPrimer } from '@/lib/football/primer'
import { buildRecap } from '@/lib/football/postmatch'
import { formationLayout } from '@/lib/football/lineup'
import type { Fixture, StandingRow } from '@/lib/football/types'

const row = (position: number, team: string, played: number, points: number, gd = 0): StandingRow => ({ position, teamId: position, team, played, won: 0, draw: 0, lost: 0, points, gf: 0, ga: 0, gd })
const table20 = (leader = 60, second = 58, played = 30) => Array.from({ length: 20 }, (_, i) => row(i + 1, i === 0 ? 'Arsenal FC' : i === 1 ? 'Manchester City FC' : `Team ${i + 1}`, played, i === 0 ? leader : i === 1 ? second : 50 - i * 2))

describe('provider normalisers (recorded response shapes)', () => {
  it('maps a matches response', () => {
    const fx = normaliseMatches('PL', { matches: [{ id: 1, utcDate: '2026-12-12T15:00:00Z', status: 'TIMED', matchday: 15, stage: 'REGULAR_SEASON', season: { startDate: '2026-08-15' }, homeTeam: { id: 57, name: 'Arsenal FC' }, awayTeam: { id: 65, name: 'Manchester City FC' }, score: { winner: null, fullTime: { home: null, away: null } } }] })
    expect(fx).toHaveLength(1); expect(fx[0]).toMatchObject({ id: 1, season: 2026, home: { name: 'Arsenal FC' }, homeGoals: null, status: 'TIMED' })
  })
  it('maps standings and scorers', () => {
    const st = normaliseStandings({ season: { startDate: '2026-08-15' }, standings: [{ type: 'TOTAL', table: [{ position: 1, team: { id: 57, name: 'Arsenal FC' }, playedGames: 10, won: 7, draw: 2, lost: 1, points: 23, goalsFor: 20, goalsAgainst: 7, goalDifference: 13 }] }] })
    expect(st?.rows[0]).toMatchObject({ team: 'Arsenal FC', points: 23, gd: 13 })
    expect(normaliseScorers({ scorers: [{ player: { name: 'A B' }, team: { name: 'Arsenal FC' }, goals: 9, assists: null }] }).rows[0]).toMatchObject({ player: 'A B', goals: 9, assists: null })
  })
  it('the HTTP client sends the key and never touches the network when fetch is faked', async () => {
    const fake = vi.fn(async () => new Response(JSON.stringify({ matches: [] }), { status: 200 }))
    await new FootballDataOrg('KEY', fake as unknown as typeof fetch).matches('PL')
    expect(fake).toHaveBeenCalledOnce()
    expect((fake.mock.calls[0] as unknown as [string, RequestInit])[1].headers).toMatchObject({ 'X-Auth-Token': 'KEY' })
  })
  it('surfaces rate limiting', async () => {
    const fake = vi.fn(async () => new Response('{}', { status: 429, headers: { 'X-RequestCounter-Reset': '42' } }))
    await expect(new FootballDataOrg('K', fake as unknown as typeof fetch).standings('PL')).rejects.toBeInstanceOf(RateLimited)
  })
})

describe('ingest with a fake provider', () => {
  const fx: Fixture = { id: 1, competition: 'PL', season: 2026, matchday: 1, stage: null, kickoff: '2026-12-12T15:00:00Z', status: 'TIMED', home: { id: 1, name: 'A' }, away: { id: 2, name: 'B' }, homeGoals: null, awayGoals: null, winner: null, lineups: null, detail: null, fetchedAt: 'x' }
  it('writes each collection and survives one competition failing', async () => {
    const provider: FootballProvider = {
      matches: async (c) => { if (c === 'BAD') throw new Error('boom'); return [fx] },
      standings: async () => ({ season: 2026, rows: [row(1, 'A', 1, 3)] }), scorers: async () => ({ season: 2026, rows: [] }),
    }
    const sink: Sink = { upsertFixtures: vi.fn(async () => {}), upsertStandings: vi.fn(async () => {}), upsertScorers: vi.fn(async () => {}) }
    const reports = await runIngest(provider, sink, ['PL', 'BAD'], async () => {})
    expect(reports[0]).toMatchObject({ code: 'PL', fixtures: 1, standings: 1, scorers: 0, errors: [] })
    expect(reports[1].errors[0]).toContain('boom'); expect(reports[1].standings).toBe(1)
    expect(sink.upsertFixtures).toHaveBeenCalledTimes(1)
  })
  it('retries once after a rate limit', async () => {
    let n = 0
    const provider: FootballProvider = { matches: async () => { if (n++ === 0) throw new RateLimited(1); return [fx] }, standings: async () => null, scorers: async () => ({ season: 0, rows: [] }) }
    const sink: Sink = { upsertFixtures: vi.fn(async () => {}), upsertStandings: vi.fn(async () => {}), upsertScorers: vi.fn(async () => {}) }
    const r = await runIngest(provider, sink, ['PL'], async () => {})
    expect(r[0].fixtures).toBe(1); expect(n).toBe(2)
  })
})

describe('team matching', () => {
  it('matches provider names to our clubs and leaves unknowns unlinked', () => {
    expect(clubIdForTeam('Arsenal FC')).toBe('arsenal'); expect(clubIdForTeam('Manchester United FC')).toBe('manchester-united')
    expect(clubIdForTeam('FC Internazionale Milano')).toBe('inter-milan'); expect(clubIdForTeam('Atlético de Madrid')).toBe('atletico-madrid')
    expect(clubIdForTeam('Totally Unknown FC')).toBeNull()
  })
})

describe('table context', () => {
  it('flags a title race when the gap is small late on', () => {
    const s = titleStory(table20(60, 58, 32)); expect(s.kind).toBe('title-race'); expect(s.text).toContain('2 points')
  })
  it('says the title is decided only when arithmetic proves it', () => {
    expect(titleStory(table20(80, 60, 34)).kind).toBe('title-clear'); expect(titleStory(table20(70, 60, 34)).kind).not.toBe('title-clear')
  })
  it('does not call an early season a title race', () => { expect(titleStory(table20(20, 19, 8)).kind).toBe('early') })
  it('computes zones and gaps', () => {
    const t = table20(); const c = teamContext(t, 'Team 19', 'PL')!
    expect(c.zone).toBe('relegation'); expect(c.gapToSafety).toBeGreaterThan(0)
    expect(teamContext(t, 'Arsenal FC', 'PL')!.zone).toBe('title')
    expect(relegationStory(t, 'PL').text).toContain('bottom 3')
  })
  it('reconstructs the table before a match', () => {
    const t = [row(1, 'A', 10, 25, 5), row(2, 'B', 10, 23, 4), row(3, 'C', 10, 20, 0), ...Array.from({ length: 5 }, (_, i) => row(4 + i, `T${i}`, 10, 5 - i))]
    const before = tableWithout(t, 'A', 'B', 2, 1)
    expect(before.find((r) => r.team === 'A')!.points).toBe(22); expect(before.find((r) => r.team === 'B')!.points).toBe(23); expect(before[0].team).toBe('B')
  })
})

const fixture = (over: Partial<Fixture> = {}): Fixture => ({ id: 5, competition: 'PL', season: 2026, matchday: 30, stage: null, kickoff: '2026-04-01T15:00:00Z', status: 'TIMED', home: { id: 1, name: 'Arsenal FC' }, away: { id: 2, name: 'Manchester City FC' }, homeGoals: null, awayGoals: null, winner: null, lineups: null, detail: null, fetchedAt: 'x', ...over })

describe('primer', () => {
  it('explains stakes from the table and links curated players', () => {
    const p = buildPrimer(fixture(), table20(), [{ player: 'X Y', team: 'Arsenal FC', goals: 14, assists: 3, penalties: 0 }])
    expect(p.why.join(' ')).toMatch(/top the table|title/i); expect(p.watch.some((w) => w.name === 'X Y')).toBe(true)
    expect(p.facts.length).toBe(2)
    expect(p.why.join(' ')).toContain('2 points clear of 2nd') // regression: used to report the gap to 4th
  })
  it('says what it could not say instead of inventing', () => {
    const p = buildPrimer(fixture({ home: { id: 9, name: 'Unknown A' }, away: { id: 8, name: 'Unknown B' } }), null, null)
    expect(p.why).toEqual([]); expect(p.gaps.length).toBeGreaterThan(1)
  })
})

describe('recap', () => {
  const done = (hg: number, ag: number, extra: Partial<Fixture> = {}) => fixture({ status: 'FINISHED', homeGoals: hg, awayGoals: ag, ...extra })
  it('returns null for unfinished matches', () => { expect(buildRecap(fixture(), null, null)).toBeNull() })
  it('reads a goalless draw and a big margin differently', () => {
    expect(buildRecap(done(0, 0), null, null)!.decided[0]).toMatch(/Goalless/); expect(buildRecap(done(4, 0), null, null)!.decided[0]).toMatch(/4-goal margin/)
  })
  it('finds the decisive late goal only when goal minutes exist', () => {
    const withGoals = done(2, 1, { detail: { goals: [{ minute: 10, team: 'away', scorer: 'A', type: null }, { minute: 40, team: 'home', scorer: 'B', type: null }, { minute: 89, team: 'home', scorer: 'C', type: null }] } })
    expect(buildRecap(withGoals, null, null)!.decided.join(' ')).toMatch(/89'.*late winner/)
    expect(buildRecap(done(2, 1), null, null)!.gaps.join(' ')).toMatch(/Goal times are not available/)
  })
  it('does not name a decisive goal when the goal list is incomplete', () => {
    const r = buildRecap(done(3, 1, { detail: { goals: [{ minute: 89, team: 'home', scorer: 'C', type: null }] } }), null, null)!
    expect(r.decided.join(' ')).not.toMatch(/decisive/); expect(r.gaps.join(' ')).toMatch(/incomplete/)
  })
  it('does not claim table movement from a stale table', () => {
    const r = buildRecap(done(1, 0), table20(), '2026-03-01T00:00:00Z')!
    expect(r.table).toEqual([]); expect(r.gaps.join(' ')).toMatch(/not been refreshed/)
  })
})

describe('lineup layout', () => {
  it('lays out 11 players for valid formations', () => {
    for (const f of ['4-3-3', '4-2-3-1', '3-5-2', '5-3-2', '4-1-4-1']) expect(formationLayout(f)).toHaveLength(11)
  })
  it('rejects invalid shapes', () => { for (const f of ['4-3-4', 'abc', '', null, '11']) expect(formationLayout(f as string)).toBeNull() })
  it('keeps every spot on the pitch', () => { for (const s of formationLayout('3-4-3')!) { expect(s.x).toBeGreaterThanOrEqual(0); expect(s.x).toBeLessThanOrEqual(1); expect(s.y).toBeLessThan(1) } })
})
