import { getPublicReadClient } from '@/lib/supabase/server'
import { FAKE_ENABLED, fakeFixtures, fakeScorers, fakeStandings } from './fake'
import type { Fixture, Scorer, Snapshot, StandingRow } from './types'
import { clubIdForTeam } from './teams'

export interface Source { fetchedAt: string | null; source: string; fake: boolean }
/* eslint-disable @typescript-eslint/no-explicit-any */
const fromRow = (r: any): Fixture => ({
  id: r.id, competition: r.competition, season: r.season, matchday: r.matchday, stage: r.stage, kickoff: r.kickoff, status: r.status,
  home: { id: r.home_id, name: r.home_name }, away: { id: r.away_id, name: r.away_name }, homeGoals: r.home_goals, awayGoals: r.away_goals, winner: r.winner,
  lineups: r.lineups ?? null, detail: r.detail ?? null, fetchedAt: r.fetched_at,
})

export async function getFixtures(): Promise<{ fixtures: Fixture[]; meta: Source }> {
  if (FAKE_ENABLED) return { fixtures: fakeFixtures(), meta: { fetchedAt: new Date().toISOString(), source: 'SYNTHETIC TEST DATA', fake: true } }
  const sb = getPublicReadClient()
  if (!sb) return { fixtures: [], meta: { fetchedAt: null, source: 'football-data.org', fake: false } }
  const from = new Date(Date.now() - 8 * 86_400_000).toISOString(), to = new Date(Date.now() + 21 * 86_400_000).toISOString()
  const { data } = await sb.from('fixtures').select('*').gte('kickoff', from).lte('kickoff', to).order('kickoff')
  const fixtures = (data ?? []).map(fromRow)
  return { fixtures, meta: { fetchedAt: fixtures.reduce<string | null>((m, f) => (!m || f.fetchedAt > m ? f.fetchedAt : m), null), source: 'football-data.org', fake: false } }
}

export async function getFixture(id: number): Promise<{ fixture: Fixture | null; meta: Source }> {
  if (FAKE_ENABLED) return { fixture: fakeFixtures().find((f) => f.id === id) ?? null, meta: { fetchedAt: new Date().toISOString(), source: 'SYNTHETIC TEST DATA', fake: true } }
  const sb = getPublicReadClient()
  if (!sb) return { fixture: null, meta: { fetchedAt: null, source: 'football-data.org', fake: false } }
  const { data } = await sb.from('fixtures').select('*').eq('id', id).maybeSingle()
  return { fixture: data ? fromRow(data) : null, meta: { fetchedAt: data?.fetched_at ?? null, source: 'football-data.org', fake: false } }
}

export async function getStandings(code: string): Promise<{ snap: Snapshot<StandingRow[]> | null; meta: Source }> {
  if (FAKE_ENABLED) { const f = fakeStandings(); return { snap: code === 'PL' ? { rows: f.rows, fetchedAt: f.fetchedAt, source: 'SYNTHETIC TEST DATA' } : null, meta: { fetchedAt: f.fetchedAt, source: 'SYNTHETIC TEST DATA', fake: true } } }
  const sb = getPublicReadClient()
  if (!sb) return { snap: null, meta: { fetchedAt: null, source: 'football-data.org', fake: false } }
  const { data } = await sb.from('standings').select('*').eq('competition', code).order('season', { ascending: false }).limit(1).maybeSingle()
  return { snap: data ? { rows: data.table_rows, fetchedAt: data.fetched_at, source: data.source } : null, meta: { fetchedAt: data?.fetched_at ?? null, source: 'football-data.org', fake: false } }
}

export async function getScorers(code: string): Promise<Scorer[] | null> {
  if (FAKE_ENABLED) return code === 'PL' ? fakeScorers() : null
  const sb = getPublicReadClient()
  if (!sb) return null
  const { data } = await sb.from('scorers').select('rows').eq('competition', code).order('season', { ascending: false }).limit(1).maybeSingle()
  return data?.rows ?? null
}

export interface FixtureListItem { id: number; competition: string; kickoff: string; status: string; home: string; away: string; homeClub: string | null; awayClub: string | null; homeGoals: number | null; awayGoals: number | null }
export const toListItem = (f: Fixture): FixtureListItem => ({
  id: f.id, competition: f.competition, kickoff: f.kickoff, status: f.status, home: f.home.name, away: f.away.name,
  homeClub: clubIdForTeam(f.home.name), awayClub: clubIdForTeam(f.away.name), homeGoals: f.homeGoals, awayGoals: f.awayGoals,
})
