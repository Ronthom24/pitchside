import type { StandingRow } from './types'

export interface CompetitionRules { teams?: number; relegation: number; europe: number; matchdays?: number; label: string }
/** Typical zones, stated as "typically": qualification slots vary by country coefficient and cup winners. */
export const RULES: Record<string, CompetitionRules> = {
  PL: { relegation: 3, europe: 4, label: 'Premier League' }, PD: { relegation: 3, europe: 4, label: 'La Liga' },
  SA: { relegation: 3, europe: 4, label: 'Serie A' }, BL1: { relegation: 2, europe: 4, label: 'Bundesliga' },
  FL1: { relegation: 3, europe: 3, label: 'Ligue 1' }, DED: { relegation: 2, europe: 1, label: 'Eredivisie' }, PPL: { relegation: 2, europe: 3, label: 'Primeira Liga' },
}

export type Zone = 'title' | 'europe' | 'safe' | 'relegation' | 'none'
export interface TeamContext { row: StandingRow; zone: Zone; gapToLeader: number; gapToSecond: number | null; gapToEurope: number | null; gapToSafety: number | null; left: number; ppg: number }

export function totalMatchdays(table: StandingRow[]): number { return (table.length - 1) * 2 }

export function teamContext(table: StandingRow[], team: string, code: string): TeamContext | null {
  const row = table.find((r) => r.team === team)
  if (!row) return null
  const rules = RULES[code]
  const leader = table[0], n = table.length
  const total = totalMatchdays(table), left = Math.max(0, total - row.played)
  let zone: Zone = 'none'
  if (rules) zone = row.position === 1 ? 'title' : row.position <= rules.europe ? 'europe' : row.position > n - rules.relegation ? 'relegation' : 'safe'
  const euroLast = rules ? table[rules.europe - 1] : null
  const euroFirstOut = rules ? table[rules.europe] : null
  const safeLast = rules ? table[n - rules.relegation - 1] : null
  const dropFirst = rules ? table[n - rules.relegation] : null
  return {
    row, zone, left, ppg: row.played ? row.points / row.played : 0, gapToLeader: leader.points - row.points, gapToSecond: row.position === 1 && table[1] ? row.points - table[1].points : null,
    gapToEurope: euroLast && euroFirstOut ? (row.position <= rules!.europe ? row.points - euroFirstOut.points : euroLast.points - row.points) : null,
    gapToSafety: safeLast && dropFirst ? (row.position > n - rules!.relegation ? safeLast.points - row.points : row.points - dropFirst.points) : null,
  }
}

export interface Story { kind: 'title-race' | 'title-clear' | 'early' | 'relegation' | 'none'; text: string }

/** Plain-language reading of the whole table. Every claim is arithmetic on the standings: no forecasts. */
export function titleStory(table: StandingRow[]): Story {
  if (table.length < 4) return { kind: 'none', text: '' }
  const [a, b] = table
  const left = Math.max(0, totalMatchdays(table) - a.played), gap = a.points - b.points
  if (a.played === 0) return { kind: 'early', text: 'The season has not started.' }
  if (gap > left * 3) return { kind: 'title-clear', text: `${a.team} cannot be caught: they lead ${b.team} by ${gap} points with only ${left * 3} still available to the chasers.` }
  if (left > 24) return { kind: 'early', text: `It is early. ${a.team} lead on ${a.points} points, ${gap === 0 ? 'level with' : `${gap} ahead of`} ${b.team}, and there are ${left} games left each.` }
  if (gap <= 6) return { kind: 'title-race', text: `A real title race: ${a.team} lead ${b.team} by ${gap === 0 ? 'nothing (level on points)' : `${gap} point${gap === 1 ? '' : 's'}`} with ${left} games each to play. A single win is worth 3 points, so a gap of ${gap} can vanish in ${Math.ceil(gap / 3) || 1} game${Math.ceil(gap / 3) > 1 ? 's' : ''}.` }
  return { kind: 'title-race', text: `${a.team} are ${gap} points clear of ${b.team} with ${left} games each to play: a strong position, but not yet decided.` }
}

export function relegationStory(table: StandingRow[], code: string): Story {
  const rules = RULES[code]
  if (!rules || table.length < 8) return { kind: 'none', text: '' }
  const n = table.length
  const safe = table[n - rules.relegation - 1], first = table[n - rules.relegation]
  const gap = safe.points - first.points
  return {
    kind: 'relegation',
    text: `The bottom ${rules.relegation} go down. ${first.team} are the highest team currently in the drop zone, ${gap} point${gap === 1 ? '' : 's'} behind ${safe.team}, who are the lowest team currently safe.`,
  }
}

/** The table as it stood before a finished match: subtract its points/goals from both teams and re-rank. */
export function tableWithout(table: StandingRow[], home: string, away: string, hg: number, ag: number): StandingRow[] {
  const hp = hg > ag ? 3 : hg === ag ? 1 : 0, ap = ag > hg ? 3 : hg === ag ? 1 : 0
  const rows = table.map((r) => {
    if (r.team === home) return { ...r, played: r.played - 1, points: r.points - hp, gf: r.gf - hg, ga: r.ga - ag, gd: r.gd - (hg - ag) }
    if (r.team === away) return { ...r, played: r.played - 1, points: r.points - ap, gf: r.gf - ag, ga: r.ga - hg, gd: r.gd - (ag - hg) }
    return r
  })
  rows.sort((x, y) => y.points - x.points || y.gd - x.gd || y.gf - x.gf || x.team.localeCompare(y.team))
  return rows.map((r, i) => ({ ...r, position: i + 1 }))
}
