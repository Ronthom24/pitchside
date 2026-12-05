import { getPublicReadClient } from '@/lib/supabase/server'
import type { PlayerStatus } from './status'

export interface DirStint { club: string; wd: string; from: number | null; to: number | null }
export interface DirPlayer {
  wikidata: string; slug: string; name: string; birth_date: string | null; death_date: string | null; gender: 'male' | 'female' | null
  nationalities: string[]; positions: string[]; status: PlayerStatus; status_basis: string
  current_club: string | null; current_club_wikidata: string | null
  career: DirStint[]; national_teams: { team: string; wd: string; from: number | null; to: number | null }[]
  sitelinks: number; as_of: string; squad_verified_at: string | null
}
export type DirPlayerRow = Pick<DirPlayer, 'slug' | 'name' | 'nationalities' | 'positions' | 'status' | 'current_club' | 'birth_date'>

const ROW = 'slug,name,nationalities,positions,status,current_club,birth_date'
export const PAGE_SIZE = 48

/** The directory lives in Supabase (too big to ship). Returns null when it is not configured, so pages degrade honestly. */
export const playerDbConfigured = () => getPublicReadClient() !== null

export async function getDirPlayer(slug: string): Promise<DirPlayer | null> {
  const db = getPublicReadClient()
  if (!db) return null
  const { data } = await db.from('player_directory').select('*').eq('slug', slug).maybeSingle()
  return (data as DirPlayer | null) ?? null
}

export async function searchPlayers(q: string, limit = 30): Promise<DirPlayerRow[]> {
  const db = getPublicReadClient()
  if (!db || q.trim().length < 2) return []
  const safe = q.trim().replace(/[%,()]/g, ' ')
  const { data } = await db.from('player_directory').select(ROW).ilike('name', `%${safe}%`).order('sitelinks', { ascending: false }).limit(limit)
  return (data as DirPlayerRow[] | null) ?? []
}

export async function browsePlayers(opts: { nationality?: string; status?: string; page: number }): Promise<{ rows: DirPlayerRow[]; total: number }> {
  const db = getPublicReadClient()
  if (!db) return { rows: [], total: 0 }
  let q = db.from('player_directory').select(ROW, { count: 'estimated' })
  if (opts.nationality) q = q.contains('nationalities', [opts.nationality])
  if (opts.status) q = q.eq('status', opts.status)
  const from = (opts.page - 1) * PAGE_SIZE
  const { data, count } = await q.order('sitelinks', { ascending: false }).range(from, from + PAGE_SIZE - 1)
  return { rows: (data as DirPlayerRow[] | null) ?? [], total: count ?? 0 }
}

export async function playersOfClubWikidata(wd: string, limit = 60): Promise<DirPlayerRow[]> {
  const db = getPublicReadClient()
  if (!db) return []
  const { data } = await db.from('player_directory').select(ROW).eq('current_club_wikidata', wd).in('status', ['active', 'unconfirmed']).order('sitelinks', { ascending: false }).limit(limit)
  return (data as DirPlayerRow[] | null) ?? []
}

export const STATUS_LABEL: Record<PlayerStatus, string> = { active: 'Active', retired: 'Retired', deceased: 'Deceased', unconfirmed: 'Status unconfirmed' }
