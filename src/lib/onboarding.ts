import type { Club, Track } from '@/lib/content'

export interface Question { id: string; question: string; hint?: string; multi?: boolean; options: { label: string; tag: string }[] }

/** Q1 decides the starting level. It is not a taste tag, so it is kept apart from the club-matching questions. */
export const EXPERIENCE: Question = {
  id: 'experience', question: 'How would you describe yourself and football?',
  options: [
    { label: 'I’m new. I don’t know the rules yet', tag: 'newcomer' },
    { label: 'I watch sometimes, but I get lost', tag: 'fan' },
    { label: 'I follow a club closely, I want to understand the tactics', tag: 'student' },
    { label: 'I want the numbers: xG, pressing metrics, scouting', tag: 'analyst' },
  ],
}

export const TASTE: Question[] = [
  { id: 'style', question: 'What kind of football do you enjoy watching?', options: [
    { label: 'Fast, attacking football', tag: 'attacking' }, { label: 'Disciplined, defensive football', tag: 'defensive' }] },
  { id: 'age', question: 'Historic clubs, or clubs on the rise?', options: [
    { label: 'Historic, storied clubs', tag: 'historic' }, { label: 'Clubs built by recent success', tag: 'modern-success' }] },
  { id: 'fans', question: 'What kind of fanbase appeals to you?', hint: 'Pick any that apply.', multi: true, options: [
    { label: 'A huge global fanbase', tag: 'global-fanbase' }, { label: 'A fiercely passionate local following', tag: 'passionate-fanbase' }, { label: 'An underdog spirit', tag: 'underdog-spirit' }] },
  { id: 'club', question: 'What matters most about the club itself?', hint: 'Pick any that apply.', multi: true, options: [
    { label: 'A cabinet full of trophies', tag: 'trophy-laden' }, { label: 'Developing young players', tag: 'youth-development' }] },
  { id: 'league', question: 'Which leagues interest you?', hint: 'Pick any, or none.', multi: true, options: [
    { label: 'Premier League', tag: 'premier-league' }, { label: 'La Liga', tag: 'la-liga' }, { label: 'Serie A', tag: 'serie-a' },
    { label: 'Bundesliga', tag: 'bundesliga' }, { label: 'Ligue 1', tag: 'ligue-1' }, { label: 'Indian Super League', tag: 'isl' }] },
]

export const TAG_LABEL: Record<string, string> = Object.fromEntries([EXPERIENCE, ...TASTE].flatMap((q) => q.options.map((o) => [o.tag, o.label])))
const LEAGUE_TAGS = new Set(['premier-league', 'la-liga', 'serie-a', 'bundesliga', 'ligue-1', 'isl'])

export interface ClubMatch { club: Club; matched: string[]; score: number }

/**
 * Score clubs on documented identity tags. If the user chose leagues, only clubs in those leagues are eligible
 * (picking "Indian Super League" must never return a Premier League club). Ties break on fewer unrequested tags,
 * then name, so results are deterministic and never a black box: every match lists the tags that matched.
 */
export function matchClubs(tags: string[], clubs: Club[], limit = 5): ClubMatch[] {
  const wanted = new Set(tags.filter((t) => t in TAG_LABEL && t !== 'newcomer' && t !== 'fan' && t !== 'student' && t !== 'analyst'))
  const leagues = [...wanted].filter((t) => LEAGUE_TAGS.has(t))
  const out: ClubMatch[] = []
  for (const club of clubs) {
    if (leagues.length && !leagues.some((l) => club.identity_tags.includes(l))) continue
    const matched = [...wanted].filter((t) => club.identity_tags.includes(t))
    if (wanted.size && !matched.length) continue
    out.push({ club, matched, score: matched.length })
  }
  const extras = (m: ClubMatch) => m.club.identity_tags.filter((t) => !wanted.has(t)).length
  out.sort((a, b) => b.score - a.score || extras(a) - extras(b) || a.club.name.localeCompare(b.club.name))
  return out.slice(0, limit)
}

export const trackFromAnswer = (tag: string): Track => (['newcomer', 'fan', 'student', 'analyst'].includes(tag) ? (tag as Track) : 'newcomer')
