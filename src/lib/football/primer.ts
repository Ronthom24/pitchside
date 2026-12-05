import { clubs as allClubs, playersOfClub, rivalriesOfClub, getClub, type Club } from '@/lib/content'
import { clubIdForTeam } from './teams'
import { teamContext, titleStory, relegationStory, RULES, type TeamContext } from './standings'
import type { Fixture, Scorer, StandingRow } from './types'

export interface PrimerLink { glossaryId?: string; lessonId?: string }
export interface Primer {
  headline: string
  why: string[]
  watch: { name: string; team: string; reason: string; href?: string }[]
  lookFor: ({ text: string } & PrimerLink)[]
  facts: string[]            // plain facts used above, shown so the reader can check them
  gaps: string[]             // what we could not say, and why
}

const ordinal = (n: number) => `${n}${['th', 'st', 'nd', 'rd'][(n % 100 >> 3) ^ 1 && n % 10 < 4 ? n % 10 : 0]}`
const pts = (n: number) => `${n} point${n === 1 ? '' : 's'}`

function zoneSentence(team: string, c: TeamContext, code: string): string | null {
  const rules = RULES[code]
  if (!rules) return null
  if (c.zone === 'title') return `${team} top the table${c.gapToSecond !== null && c.gapToSecond > 0 ? `, ${pts(c.gapToSecond)} clear of 2nd` : ''}.`
  if (c.zone === 'europe') return `${team} are ${ordinal(c.row.position)}, inside the top ${rules.europe} that typically qualify for the Champions League${c.gapToEurope !== null ? ` (cushion over the first team outside: ${pts(c.gapToEurope)})` : ''}.`
  if (c.zone === 'relegation') return `${team} are ${ordinal(c.row.position)}, inside the bottom ${rules.relegation} who go down${c.gapToSafety !== null ? `, ${pts(c.gapToSafety)} from safety` : ''}.`
  if (c.zone === 'safe') return `${team} are ${ordinal(c.row.position)}${c.gapToSafety !== null ? `: ${pts(c.gapToSafety)} above the drop zone` : ''}${c.gapToEurope !== null && c.gapToEurope > 0 ? `, ${pts(c.gapToEurope)} off the European places` : ''}.`
  return null
}

/** Style-based "what to look for". Built only from documented club fields, linked to the glossary and lessons. */
function lookFor(home: Club | undefined, away: Club | undefined) {
  const out: Primer['lookFor'] = []
  for (const c of [home, away]) {
    if (!c) continue
    if (c.playing_style_summary) out.push({ text: `${c.short_name}: ${c.playing_style_summary}` })
    else if (c.typical_formation) out.push({ text: `${c.short_name} usually line up in a ${c.typical_formation}.`, lessonId: 'understanding-formations' })
  }
  const text = [home?.playing_style_summary, away?.playing_style_summary].filter(Boolean).join(' ').toLowerCase()
  if (/press/.test(text)) out.push({ text: 'Watch the first five seconds after a turnover: who wins the ball back, and how high up the pitch?', glossaryId: 'gegenpressing', lessonId: 'pressing-and-blocks' })
  if (/counter/.test(text)) out.push({ text: 'Counter-attacks: when one side loses the ball, how quickly can the other get forward before the defence recovers?', lessonId: 'transitions' })
  if (/possession|build-up/.test(text)) out.push({ text: 'Build-up: do the centre-backs split wide and the full-backs step into midfield?', lessonId: 'build-up-play' })
  if (home?.typical_formation && away?.typical_formation && home.typical_formation !== away.typical_formation)
    out.push({ text: `Shape against shape: ${home.typical_formation} versus ${away.typical_formation}. Where do the extra players end up?`, lessonId: 'understanding-formations' })
  return out.slice(0, 5)
}

export function buildPrimer(f: Fixture, table: StandingRow[] | null, scorers: Scorer[] | null): Primer {
  const hId = clubIdForTeam(f.home.name), aId = clubIdForTeam(f.away.name)
  const home = hId ? getClub(hId) : undefined, away = aId ? getClub(aId) : undefined
  const why: string[] = [], facts: string[] = [], gaps: string[] = []
  const hc = table ? teamContext(table, f.home.name, f.competition) : null
  const ac = table ? teamContext(table, f.away.name, f.competition) : null

  for (const [t, c] of [[f.home.name, hc], [f.away.name, ac]] as const) {
    if (!c) continue
    const s = zoneSentence(t, c, f.competition)
    if (s) why.push(s)
    facts.push(`${t}: ${ordinal(c.row.position)}, ${c.row.points} points from ${c.row.played} games (${c.row.won}W ${c.row.draw}D ${c.row.lost}L, goal difference ${c.row.gd > 0 ? '+' : ''}${c.row.gd}).`)
  }
  if (hc && ac && table) {
    const gap = Math.abs(hc.row.points - ac.row.points)
    const stakes = [hc.zone, ac.zone]
    if (stakes.includes('title') || (stakes.includes('europe') && titleStory(table).kind === 'title-race' && hc.row.position <= 3 && ac.row.position <= 3))
      why.push(`With ${pts(gap)} between them, this result moves the title picture. ${titleStory(table).text}`)
    else if (stakes.every((z) => z === 'relegation')) why.push(`Both sides are in the drop zone: a six-point game. A win lifts one team ${pts(3)} clear of the other.`)
    else if (stakes.includes('relegation') && !stakes.every((z) => z === 'relegation')) why.push(`For the side in the bottom ${RULES[f.competition]?.relegation ?? 3}, every point matters in the fight to stay up. ${relegationStory(table, f.competition).text}`)
    else if (gap <= 3) why.push(`Only ${pts(gap)} separate them in the table, so the winner takes the places.`)
  }
  if (!hc || !ac) gaps.push('No league table is stored for this competition yet, so we cannot say what is at stake in the standings.')

  // Rivalries from our curated data
  if (hId && aId) {
    const r = rivalriesOfClub(hId).find((x) => x.club_a_id === aId || x.club_b_id === aId)
    if (r) why.unshift(`${r.name}. ${r.summary}`)
  }

  const watch: Primer['watch'] = []
  for (const [teamName, id] of [[f.home.name, hId], [f.away.name, aId]] as const) {
    const sc = scorers?.find((s) => s.team === teamName)
    if (sc) watch.push({ name: sc.player, team: teamName, reason: `${sc.goals} league goal${sc.goals === 1 ? '' : 's'} this season${sc.assists ? ` and ${sc.assists} assist${sc.assists === 1 ? '' : 's'}` : ''}: the top scorer for ${teamName} among the competition's leading scorers.` })
    if (id) for (const p of playersOfClub(id).filter((x) => !x.is_retired).slice(0, 1)) {
      if (!watch.some((w) => w.name === p.name)) watch.push({ name: p.name, team: teamName, reason: p.playing_style ?? `${p.position}`, href: `/players/${p.id}` })
    }
  }
  if (!watch.length) gaps.push('No players to watch: we hold no curated players for these clubs and no scorers list for this competition.')
  if (!home && !away) gaps.push('We have no club profiles for either team, so "what to look for" is not available.')

  const headline = hc && ac
    ? `${f.home.name} (${ordinal(hc.row.position)}) host ${f.away.name} (${ordinal(ac.row.position)})`
    : `${f.home.name} v ${f.away.name}`
  return { headline, why, watch: watch.slice(0, 4), lookFor: lookFor(home, away), facts, gaps }
}

export const clubsList = allClubs
