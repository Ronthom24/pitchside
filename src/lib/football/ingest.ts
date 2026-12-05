import { RateLimited, type FootballProvider } from './provider'
import type { Fixture, Scorer, StandingRow } from './types'

export interface Sink {
  upsertFixtures(rows: Fixture[]): Promise<void>
  upsertStandings(code: string, season: number, rows: StandingRow[]): Promise<void>
  upsertScorers(code: string, season: number, rows: Scorer[]): Promise<void>
}
export interface IngestReport { code: string; fixtures: number; standings: number; scorers: number; errors: string[] }

/** Free tier allows 10 requests/minute. 6.5 s between calls keeps us safely under it. */
export const REQUEST_GAP_MS = 6500

/**
 * Pulls matches, standings and scorers per competition into the sink. One competition failing never stops the others.
 * `provider` and `sleep` are injected: tests pass a fake provider and a no-op sleep, so no network or quota is ever used.
 */
export async function runIngest(provider: FootballProvider, sink: Sink, codes: readonly string[], sleep: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms))): Promise<IngestReport[]> {
  const reports: IngestReport[] = []
  const call = async <T,>(fn: () => Promise<T>): Promise<T> => {
    try { return await fn() } catch (e) {
      if (e instanceof RateLimited) { await sleep(Math.max(e.retryAfterSeconds, 1) * 1000 + 500); return fn() }
      throw e
    } finally { await sleep(REQUEST_GAP_MS) }
  }
  for (const code of codes) {
    const rep: IngestReport = { code, fixtures: 0, standings: 0, scorers: 0, errors: [] }
    let season = 0
    try {
      const matches = await call(() => provider.matches(code))
      if (matches.length) { season = matches[0].season; await sink.upsertFixtures(matches); rep.fixtures = matches.length }
    } catch (e) { rep.errors.push(`matches: ${(e as Error).message}`) }
    try {
      const st = await call(() => provider.standings(code))
      if (st && st.rows.length) { await sink.upsertStandings(code, st.season || season, st.rows); rep.standings = st.rows.length }
    } catch (e) { rep.errors.push(`standings: ${(e as Error).message}`) }
    try {
      const sc = await call(() => provider.scorers(code))
      if (sc.rows.length) { await sink.upsertScorers(code, sc.season || season, sc.rows); rep.scorers = sc.rows.length }
    } catch (e) { rep.errors.push(`scorers: ${(e as Error).message}`) }
    reports.push(rep)
  }
  return reports
}
