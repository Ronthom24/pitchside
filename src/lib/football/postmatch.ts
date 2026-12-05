import type { Fixture, StandingRow } from './types'
import { isFinished } from './types'
import { tableWithout, teamContext, RULES } from './standings'

export interface Recap { headline: string; decided: string[]; table: string[]; gaps: string[] }

/**
 * "What decided it": a rule-based reading of the score, goal minutes (only if the feed supplied them) and the
 * movement in the table. Nothing is inferred about performance (no xG, no shots) because the free feed has none.
 */
export function buildRecap(f: Fixture, table: StandingRow[] | null, tableFetchedAt: string | null): Recap | null {
  if (!isFinished(f) || f.homeGoals === null || f.awayGoals === null) return null
  const hg = f.homeGoals, ag = f.awayGoals
  const winner = hg > ag ? f.home.name : ag > hg ? f.away.name : null
  const loser = hg > ag ? f.away.name : ag > hg ? f.home.name : null
  const margin = Math.abs(hg - ag), total = hg + ag
  const decided: string[] = [], tableLines: string[] = [], gaps: string[] = []

  const headline = winner ? `${winner} ${hg > ag ? `${hg}-${ag}` : `${ag}-${hg}`} ${loser}` : `${f.home.name} ${hg}-${ag} ${f.away.name}`
  if (!winner) decided.push(total === 0 ? 'Goalless: neither side could break the other down. A 0-0 means both defences did their job, or both attacks failed to.' : `A ${hg}-${ag} draw: each side scored, and each failed to hold on to the lead or finish the job.`)
  else if (margin === 1) decided.push(`A one-goal game. When the margin is a single goal, one moment (a chance taken, a mistake, a set piece) usually decides it.`)
  else if (margin >= 3) decided.push(`A ${margin}-goal margin is more than one moment: ${winner} were clearly better at creating and finishing chances over the 90 minutes.`)
  else decided.push(`${winner} won by ${margin} goals, enough to say the result was never really in doubt late on.`)

  const goals = f.detail?.goals
  if (goals?.length && winner && goals.length === hg + ag) {
    const side = hg > ag ? 'home' : 'away'
    const last = [...goals].sort((a, b) => a.minute - b.minute).at(-1)!
    const sorted = [...goals].sort((a, b) => a.minute - b.minute)
    // The winning goal is the (loser's goals + 1)-th goal scored by the winner.
    const lg = hg > ag ? ag : hg
    const winnerGoals = sorted.filter((g) => g.team === side)
    const decisive = winnerGoals[lg]
    if (decisive) decided.push(`The decisive goal came on ${decisive.minute}'${decisive.scorer ? ` from ${decisive.scorer}` : ''}${decisive.minute >= 80 ? ': a late winner' : decisive.minute <= 20 ? ': an early lead to protect' : ''}.`)
    if (last.minute >= 90) decided.push(`Stoppage-time drama: the last goal arrived on ${last.minute}'.`)
  } else if (winner) gaps.push('Goal times are not available from the free feed for this match, so we cannot say when it was decided.')
  if (goals?.length && goals.length !== hg + ag) gaps.push('The goal list we hold is incomplete, so we are not naming the decisive goal.')
  const reds = f.detail?.redCards
  if (reds?.length) decided.push(`${reds.length === 1 ? 'A red card' : `${reds.length} red cards`} changed the match: ${reds.map((r) => `${r.player ?? 'a player'} (${r.minute}')`).join(', ')}.`)

  // Table movement, only when the table was fetched after the match finished.
  const fresh = table && tableFetchedAt && new Date(tableFetchedAt).getTime() > new Date(f.kickoff).getTime() + 2.5 * 3_600_000
  if (table && fresh) {
    const before = tableWithout(table, f.home.name, f.away.name, hg, ag)
    for (const t of [f.home.name, f.away.name]) {
      const a = table.find((r) => r.team === t), b = before.find((r) => r.team === t)
      if (!a || !b) continue
      if (a.position !== b.position) tableLines.push(`${t} ${a.position < b.position ? 'rise' : 'fall'} from ${b.position}${b.position === 1 ? 'st' : b.position === 2 ? 'nd' : b.position === 3 ? 'rd' : 'th'} to ${a.position}${a.position === 1 ? 'st' : a.position === 2 ? 'nd' : a.position === 3 ? 'rd' : 'th'} (positions can also reflect other results since).`)
    }
    const ctx = teamContext(table, f.home.name, f.competition), rules = RULES[f.competition]
    if (ctx && rules && ctx.zone === 'relegation') tableLines.push(`${f.home.name} remain in the relegation zone.`)
    const actx = teamContext(table, f.away.name, f.competition)
    if (actx && rules && actx.zone === 'relegation') tableLines.push(`${f.away.name} remain in the relegation zone.`)
  } else if (table) gaps.push('The league table has not been refreshed since full time, so we are not claiming any table movement yet.')
  return { headline, decided, table: tableLines, gaps }
}
