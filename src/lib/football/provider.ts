import type { Fixture, Scorer, StandingRow } from './types'

/** Competitions on the football-data.org FREE tier. (No ISL, no women's football: see docs/DATA_QUALITY.md.) */
export const FREE_COMPETITIONS = ['PL', 'PD', 'SA', 'BL1', 'FL1', 'DED', 'PPL', 'ELC', 'CL', 'EC', 'WC', 'BSA'] as const
export const COMPETITION_NAMES: Record<string, string> = {
  PL: 'Premier League', PD: 'La Liga', SA: 'Serie A', BL1: 'Bundesliga', FL1: 'Ligue 1', DED: 'Eredivisie', PPL: 'Primeira Liga',
  ELC: 'Championship', CL: 'Champions League', EC: 'European Championship', WC: 'World Cup', BSA: 'Brasileirão',
}
/** Content-competition id -> provider code (used to find our own editorial page for a competition). */
export const CODE_TO_CONTENT_ID: Record<string, string> = {
  PL: 'premier-league', PD: 'la-liga', SA: 'serie-a', BL1: 'bundesliga', FL1: 'ligue-1', CL: 'champions-league', EC: 'euros', WC: 'world-cup',
}

export interface FootballProvider {
  matches(code: string, season?: number): Promise<Fixture[]>
  standings(code: string, season?: number): Promise<{ season: number; rows: StandingRow[] } | null>
  scorers(code: string, season?: number): Promise<{ season: number; rows: Scorer[] }>
}

type Fetch = typeof fetch
const num = (v: unknown): number | null => (typeof v === 'number' ? v : null)

/* ---------- normalisers (pure, tested with recorded-shape fixtures) ---------- */
export function normaliseMatches(code: string, json: unknown, now = new Date()): Fixture[] {
  const j = json as { matches?: any[]; filters?: { season?: string } } // eslint-disable-line @typescript-eslint/no-explicit-any
  return (j.matches ?? []).map((m) => ({
    id: m.id, competition: code, season: Number(m.season?.startDate?.slice(0, 4) ?? j.filters?.season ?? new Date(m.utcDate).getUTCFullYear()),
    matchday: num(m.matchday), stage: m.stage ?? null, kickoff: m.utcDate, status: m.status,
    home: { id: num(m.homeTeam?.id), name: m.homeTeam?.name ?? 'TBD' }, away: { id: num(m.awayTeam?.id), name: m.awayTeam?.name ?? 'TBD' },
    homeGoals: num(m.score?.fullTime?.home), awayGoals: num(m.score?.fullTime?.away), winner: m.score?.winner ?? null,
    lineups: null, detail: null, fetchedAt: now.toISOString(),
  })).filter((f) => f.id && f.kickoff)
}

export function normaliseStandings(json: unknown): { season: number; rows: StandingRow[] } | null {
  const j = json as { season?: { startDate?: string }; standings?: { type: string; table: any[] }[] } // eslint-disable-line @typescript-eslint/no-explicit-any
  const total = j.standings?.find((s) => s.type === 'TOTAL') ?? j.standings?.[0]
  if (!total) return null
  return {
    season: Number(j.season?.startDate?.slice(0, 4)),
    rows: total.table.map((r) => ({
      position: r.position, teamId: num(r.team?.id), team: r.team?.name, played: r.playedGames, won: r.won, draw: r.draw, lost: r.lost,
      points: r.points, gf: r.goalsFor, ga: r.goalsAgainst, gd: r.goalDifference,
    })),
  }
}

export function normaliseScorers(json: unknown): { season: number; rows: Scorer[] } {
  const j = json as { season?: { startDate?: string }; scorers?: any[] } // eslint-disable-line @typescript-eslint/no-explicit-any
  return {
    season: Number(j.season?.startDate?.slice(0, 4)),
    rows: (j.scorers ?? []).map((s) => ({ player: s.player?.name, team: s.team?.name, goals: s.goals ?? 0, assists: num(s.assists), penalties: num(s.penalties) })),
  }
}

/** Thin HTTP client. The `fetch` is injected so tests (and CI) use a fake and never touch the network. */
export class FootballDataOrg implements FootballProvider {
  constructor(private apiKey: string, private doFetch: Fetch = fetch, private base = 'https://api.football-data.org/v4') {}
  private async get(path: string): Promise<unknown> {
    const res = await this.doFetch(`${this.base}${path}`, { headers: { 'X-Auth-Token': this.apiKey } })
    if (res.status === 429) throw new RateLimited(Number(res.headers.get('X-RequestCounter-Reset') ?? 60))
    if (!res.ok) throw new Error(`football-data.org ${res.status} for ${path}`)
    return res.json()
  }
  private q = (season?: number) => (season ? `?season=${season}` : '')
  async matches(code: string, season?: number) { return normaliseMatches(code, await this.get(`/competitions/${code}/matches${this.q(season)}`)) }
  async standings(code: string, season?: number) { return normaliseStandings(await this.get(`/competitions/${code}/standings${this.q(season)}`)) }
  async scorers(code: string, season?: number) { return normaliseScorers(await this.get(`/competitions/${code}/scorers${this.q(season)}`)) }
}
export class RateLimited extends Error { constructor(public retryAfterSeconds: number) { super(`rate limited, retry in ${retryAfterSeconds}s`) } }
