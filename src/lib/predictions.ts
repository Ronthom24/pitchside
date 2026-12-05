/** Points for one prediction: 3 for the exact score, 1 for the right outcome (win/draw/loss), else 0. */
export function predictionPoints(pred: { home: number; away: number }, actual: { home: number; away: number }): 0 | 1 | 3 {
  if (pred.home === actual.home && pred.away === actual.away) return 3
  return Math.sign(pred.home - pred.away) === Math.sign(actual.home - actual.away) ? 1 : 0
}
export const isLocked = (kickoffIso: string, now = new Date()) => new Date(kickoffIso).getTime() <= now.getTime()
export const validGoals = (n: unknown): n is number => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= 20
export const LEAGUE_CODE = /^[A-Z0-9]{6}$/
export const cleanNickname = (s: string) => s.trim().replace(/\s+/g, ' ').slice(0, 24)
