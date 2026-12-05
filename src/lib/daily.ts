import { clubs, players, getCountry, getCompetition, type Club, type Player } from '@/lib/content'
import { POSITION_GROUP } from '@/content/positions'

export const MAX_GUESSES = 6
export type Mark = 'hit' | 'near' | 'miss'
export interface Cell { label: string; value: string; mark: Mark; arrow?: '↑' | '↓' }
export interface Entity { id: string; name: string; kind: 'player' | 'club'; cells: { label: string; value: string; num?: number }[] }

function mulberry32(a: number) { return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296 } }
export function dayNumber(key: string): number { const [y, m, d] = key.split('-').map(Number); return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000) }

const decade = (y: number) => Math.floor(y / 10) * 10
const playerPool = [...players].sort((a, b) => a.id.localeCompare(b.id))
const clubPool = [...clubs].sort((a, b) => a.id.localeCompare(b.id))

export function playerEntity(p: Player): Entity {
  const club = p.current_club_id ? clubs.find((c) => c.id === p.current_club_id) : undefined
  const born = p.birth_date ? Number(p.birth_date.slice(0, 4)) : undefined
  return { id: p.id, name: p.name, kind: 'player', cells: [
    { label: 'Country', value: getCountry(p.nationality_id)?.name ?? '?' },
    { label: 'Role', value: POSITION_GROUP[p.position] ?? p.position },
    { label: 'Status', value: p.is_retired ? 'Retired' : club ? 'Active' : 'Unknown' },
    { label: 'Club', value: p.is_retired ? 'Retired' : club?.name ?? 'Unknown' },
    { label: 'Born', value: born ? `${decade(born)}s` : '?', num: born ? decade(born) : undefined },
  ] }
}
export function clubEntity(c: Club): Entity {
  return { id: c.id, name: c.name, kind: 'club', cells: [
    { label: 'Country', value: getCountry(c.country_id)?.name ?? '?' },
    { label: 'League', value: getCompetition(c.current_competition_id ?? '')?.name ?? 'None listed' },
    { label: 'Founded', value: `${decade(c.founded_year)}s`, num: decade(c.founded_year) },
    { label: 'Shape', value: c.typical_formation ?? '?' },
    { label: 'City', value: c.city },
  ] }
}

/** The day's mystery: players on even days, clubs on odd days. Within a cycle nothing repeats; order is shuffled per cycle. */
export function puzzleFor(key: string): { answer: Entity; pool: Entity[]; kind: 'player' | 'club' } {
  const n = dayNumber(key), kind = n % 2 === 0 ? 'player' : 'club'
  const src = kind === 'player' ? playerPool : clubPool
  const i = Math.floor(n / 2), cycle = Math.floor(i / src.length)
  const order = src.map((_, k) => k)
  const rnd = mulberry32(cycle * 7919 + (kind === 'player' ? 11 : 13))
  for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [order[k], order[j]] = [order[j], order[k]] }
  const pick = src[order[i % src.length]]
  const toE = kind === 'player' ? (x: Player | Club) => playerEntity(x as Player) : (x: Player | Club) => clubEntity(x as Club)
  return { answer: toE(pick), pool: src.map(toE), kind }
}

export function scoreGuess(answer: Entity, guess: Entity): { cells: Cell[]; correct: boolean } {
  const cells = guess.cells.map((c, i): Cell => {
    const a = answer.cells[i]
    const unknown = c.value === '?' || c.value === 'Unknown'
    if (unknown || a.value === '?' || a.value === 'Unknown') return { label: c.label, value: c.value, mark: 'miss' }
    if (c.value === a.value) return { label: c.label, value: c.value, mark: 'hit' }
    if (c.num !== undefined && a.num !== undefined) {
      const near = Math.abs(c.num - a.num) <= 10
      return { label: c.label, value: c.value, mark: near ? 'near' : 'miss', arrow: c.num < a.num ? '↑' : '↓' }
    }
    return { label: c.label, value: c.value, mark: 'miss' }
  })
  return { cells, correct: answer.id === guess.id }
}

const EMOJI: Record<Mark, string> = { hit: '🟩', near: '🟨', miss: '⬛' }
export function shareText(key: string, kind: 'player' | 'club', rows: Cell[][], solved: boolean): string {
  const head = `Pitchside Daily ${key} (${kind}) ${solved ? rows.length : 'X'}/${MAX_GUESSES}`
  return [head, ...rows.map((r) => r.map((c) => EMOJI[c.mark]).join('')), 'pitchside.app/daily'].join('\n')
}
