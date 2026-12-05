import type { Classic, ShotRec, TeamRec } from './derive'

const SET_PIECE = new Set(['Penalty', 'Free Kick', 'Corner'])
const open = (s: ShotRec) => !SET_PIECE.has(s.type)

export interface Explanation { headline: string; points: string[] }

/** Plain-language reading of a classic match from its data. Every sentence is arithmetic on the stored shots and passes. */
export function explainClassic(c: Classic): Explanation {
  const [a, b] = c.teams
  const points: string[] = []
  const hi = a.xg >= b.xg ? a : b, lo = hi === a ? b : a
  const winner = a.score !== b.score ? (a.score > b.score ? a : b) : c.shootout ? (c.shootout.home > c.shootout.away ? a : b) : null

  const gap = Math.abs(a.xg - b.xg)
  if (gap < 0.3) points.push(`Chance quality was close: ${a.name} ${a.xg.toFixed(2)} xG to ${b.name} ${b.xg.toFixed(2)}.`)
  else points.push(`${hi.name} created the better chances: ${hi.xg.toFixed(2)} expected goals to ${lo.name}'s ${lo.xg.toFixed(2)} (xG adds up the probability that each shot becomes a goal).`)

  for (const t of [a, b]) {
    const goals = t.shots.filter((s) => s.goal), sp = goals.filter((s) => !open(s)).length
    if (t.score > 0) {
      const own = t.ownGoalsFor
      const parts = [`${goals.length - sp - 0} from open play`, sp ? `${sp} from penalties or set pieces` : '', own ? `${own} own goal${own > 1 ? 's' : ''} by the opposition` : ''].filter(Boolean)
      points.push(`${t.name} scored ${t.score}: ${parts.join(', ')}.`)
    }
  }
  const over = (t: TeamRec) => t.score - t.xg
  const lucky = over(a) > over(b) ? a : b
  if (Math.abs(over(lucky)) >= 1) points.push(`${lucky.name} scored ${(over(lucky)).toFixed(1)} more than their xG suggests: efficient finishing, or help from penalties and own goals.`)

  const poss = (t: TeamRec) => t.passes.attempted / (a.passes.attempted + b.passes.attempted)
  const ball = poss(a) >= poss(b) ? a : b
  points.push(`${ball.name} had most of the ball (${Math.round(poss(ball) * 100)}% of all passes attempted), but having the ball is not the same as being dangerous: ${ball === hi ? 'here it did translate into the better chances' : `${hi.name} were the more threatening side`}.`)
  const sh = (t: TeamRec) => `${t.name} ${t.shots.length} shots (${t.shots.filter((s) => s.outcome === 'Goal' || s.outcome === 'Saved').length} on target)`
  points.push(`Shots: ${sh(a)}, ${sh(b)}.`)
  if (c.shootout) points.push(`It finished level after extra time, so a penalty shootout decided it: ${a.name} ${c.shootout.home}-${c.shootout.away} ${b.name}.`)

  const headline = winner && winner !== hi && gap >= 0.3 ? `${winner.name} won despite creating fewer chances.` : winner ? `${winner.name} won, and the numbers largely agree.` : 'A match the numbers could not separate.'
  return { headline, points }
}
