import { clubs } from '@/lib/content'

const STOP = new Set(['fc', 'cf', 'afc', 'ac', 'as', 'sc', 'ssc', 'us', 'cd', 'sv', 'fk', 'club', 'de', 'the', 'calcio', 'football', '1', '04', '05', '09', '1899', 'hove', 'and'])
export const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w && !STOP.has(w)).join(' ')

/** Provider names that differ from ours in more than punctuation. Only add what is verifiably the same club. */
const ALIASES: Record<string, string> = {
  'internazionale milano': 'inter-milan', 'inter': 'inter-milan', 'milan': 'ac-milan', 'bayern munchen': 'bayern-munich', 'fc bayern munchen': 'bayern-munich',
  'paris saint germain': 'paris-saint-germain', 'club atletico de madrid': 'atletico-madrid', 'atletico madrid': 'atletico-madrid',
  'borussia dortmund': 'borussia-dortmund', 'bayer leverkusen': 'bayer-leverkusen', 'wolverhampton wanderers': 'wolverhampton-wanderers',
  'sl benfica': 'benfica', 'tottenham hotspur': 'tottenham-hotspur', 'newcastle united': 'newcastle-united', 'west ham united': 'west-ham-united',
  'roma': 'as-roma', 'manchester united': 'manchester-united', 'manchester city': 'manchester-city', 'porto': 'porto',
}

const index = new Map<string, string>()
for (const c of clubs) { index.set(norm(c.name), c.id); index.set(norm(c.short_name), c.id) }
for (const [k, v] of Object.entries(ALIASES)) if (clubs.some((c) => c.id === v)) index.set(k, v)

/** Match a provider team name to one of our clubs, or null. Never guesses: unknown teams stay unlinked. */
export function clubIdForTeam(name: string): string | null { return index.get(norm(name)) ?? null }
