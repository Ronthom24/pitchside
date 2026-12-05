export interface TeamRef { id: number | null; name: string }
export interface LineupSide { formation: string | null; players: { name: string; shirt: number | null; position: string | null }[] }
export interface Lineups { home: LineupSide | null; away: LineupSide | null }
export interface MatchDetail { goals?: { minute: number; team: 'home' | 'away'; scorer: string | null; type: string | null }[]; redCards?: { minute: number; team: 'home' | 'away'; player: string | null }[] }

export interface Fixture {
  id: number; competition: string; season: number; matchday: number | null; stage: string | null
  kickoff: string; status: string
  home: TeamRef; away: TeamRef
  homeGoals: number | null; awayGoals: number | null
  winner: 'HOME_TEAM' | 'AWAY_TEAM' | 'DRAW' | null
  lineups: Lineups | null; detail: MatchDetail | null
  fetchedAt: string
}
export interface StandingRow { position: number; teamId: number | null; team: string; played: number; won: number; draw: number; lost: number; points: number; gf: number; ga: number; gd: number }
export interface Scorer { player: string; team: string; goals: number; assists: number | null; penalties: number | null }
export interface Snapshot<T> { rows: T; fetchedAt: string; source: string }

export const FINISHED = new Set(['FINISHED', 'AWARDED'])
export const isFinished = (f: Pick<Fixture, 'status'>) => FINISHED.has(f.status)
export const isUpcoming = (f: Pick<Fixture, 'status'>) => ['SCHEDULED', 'TIMED'].includes(f.status)
