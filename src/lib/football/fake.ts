import type { Fixture, Scorer, StandingRow } from './types'

/**
 * SYNTHETIC test data. Only served when PITCHSIDE_FAKE_DATA=1 (local dev + e2e), and every page that shows it
 * prints a TEST DATA banner. Team names are real; the numbers are NOT real results. Never enabled in production.
 */
export const FAKE_ENABLED = process.env.PITCHSIDE_FAKE_DATA === '1'
const TEAMS = ['Arsenal FC', 'Manchester City FC', 'Liverpool FC', 'Aston Villa FC', 'Tottenham Hotspur FC', 'Chelsea FC', 'Newcastle United FC', 'Manchester United FC',
  'West Ham United FC', 'Everton FC', 'Brighton & Hove Albion FC', 'Fulham FC', 'Brentford FC', 'Crystal Palace FC', 'Nottingham Forest FC', 'Wolverhampton Wanderers FC',
  'Bournemouth AFC', 'Leeds United FC', 'Burnley FC', 'Sunderland AFC']

export function fakeStandings(now = new Date()): { rows: StandingRow[]; fetchedAt: string } {
  const rows = TEAMS.map((team, i): StandingRow => {
    const played = 20, points = 46 - i * 2 - (i > 15 ? 1 : 0), won = Math.round(points / 3.2), draw = points - won * 3 > 0 ? points - won * 3 : 0
    return { position: i + 1, teamId: 100 + i, team, played, won, draw, lost: played - won - draw, points, gf: 40 - i, ga: 14 + i * 2, gd: 26 - i * 3 }
  })
  return { rows, fetchedAt: now.toISOString() }
}
export function fakeScorers(): Scorer[] {
  return TEAMS.slice(0, 8).map((team, i) => ({ player: ['Test Striker A', 'Test Striker B', 'Test Striker C', 'Test Striker D', 'Test Striker E', 'Test Striker F', 'Test Striker G', 'Test Striker H'][i], team, goals: 15 - i, assists: 4, penalties: 1 }))
}
export function fakeFixtures(now = new Date()): Fixture[] {
  const day = 86_400_000, mk = (id: number, h: number, a: number, dOff: number, score: [number, number] | null): Fixture => ({
    id, competition: 'PL', season: 2026, matchday: 21, stage: 'REGULAR_SEASON', kickoff: new Date(now.getTime() + dOff * day).toISOString(), status: score ? 'FINISHED' : 'TIMED',
    home: { id: 100 + h, name: TEAMS[h] }, away: { id: 100 + a, name: TEAMS[a] }, homeGoals: score?.[0] ?? null, awayGoals: score?.[1] ?? null,
    winner: score ? (score[0] > score[1] ? 'HOME_TEAM' : score[0] < score[1] ? 'AWAY_TEAM' : 'DRAW') : null,
    lineups: id === 9001 ? { home: { formation: '4-3-3', players: Array.from({ length: 11 }, (_, i) => ({ name: `Test Player ${i + 1}`, shirt: i + 1, position: null })) }, away: null } : null,
    detail: score ? { goals: [...Array.from({ length: score[0] }, (_, i) => ({ minute: i === score[0] - 1 && score[0] > score[1] ? 88 : 20 + i * 25, team: 'home' as const, scorer: 'Test Striker A', type: 'REGULAR' })), ...Array.from({ length: score[1] }, (_, i) => ({ minute: 10 + i * 30, team: 'away' as const, scorer: 'Test Striker B', type: 'REGULAR' }))] } : null,
    fetchedAt: now.toISOString(),
  })
  return [mk(9001, 0, 1, 2, null), mk(9002, 2, 5, 3, null), mk(9003, 19, 18, 3, null), mk(9004, 7, 8, 5, null), mk(9101, 3, 4, -2, [2, 1]), mk(9102, 1, 7, -3, [0, 0])]
}
