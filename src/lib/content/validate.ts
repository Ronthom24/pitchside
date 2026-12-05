import type { Dataset } from './dataset'

export interface Issue { level: 'error' | 'warn'; where: string; message: string }

/** End date of an as_of value: 2025-26 -> 2026-06-30, 2026-12 -> 2026-12-31, 2026-12-05 -> itself, 2025 -> 2025-12-31. */
export function asOfEnd(asOf: string): Date {
  let m = /^(\d{4})-(\d{2})$/.exec(asOf)
  if (m) {
    const y = Number(m[1]), n = Number(m[2])
    // two-digit second part: season (n = y+1 mod 100) or month (01-12 and not a season)
    if (n === (y + 1) % 100) return new Date(Date.UTC(y + 1, 5, 30))
    return new Date(Date.UTC(y, n, 0))
  }
  m = /^(\d{4})-(\d{4})$/.exec(asOf)
  if (m) return new Date(Date.UTC(Number(m[2]), 5, 30))
  m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(asOf)
  if (m) return new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])))
  m = /^(\d{4})$/.exec(asOf)
  if (m) return new Date(Date.UTC(Number(m[1]), 11, 31))
  return new Date(NaN)
}

export const STALE_WARN_DAYS = 180
export const STALE_FAIL_DAYS = 730
/** Collections whose facts change season to season (squads, managers, current club). */
const VOLATILE: (keyof Dataset)[] = ['clubs', 'players', 'managers']

export function validateDataset(d: Dataset, today = new Date()): Issue[] {
  const issues: Issue[] = []
  const err = (where: string, message: string) => issues.push({ level: 'error', where, message })
  const warn = (where: string, message: string) => issues.push({ level: 'warn', where, message })
  const ids = (rows: { id: string }[]) => new Set(rows.map((r) => r.id))
  const dup = (name: string, rows: { id: string }[]) => {
    const seen = new Set<string>()
    for (const r of rows) { if (seen.has(r.id)) err(name, `duplicate id ${r.id}`); seen.add(r.id) }
  }
  for (const k of ['countries', 'stadiums', 'competitions', 'managers', 'clubs', 'players', 'lessons', 'glossary', 'history'] as const) dup(k, d[k])

  const country = ids(d.countries), stadium = ids(d.stadiums), comp = ids(d.competitions), mgr = ids(d.managers)
  const club = ids(d.clubs), player = ids(d.players), gloss = ids(d.glossary), lesson = ids(d.lessons)

  for (const c of d.clubs) {
    if (!country.has(c.country_id)) err(`clubs/${c.id}`, `unknown country ${c.country_id}`)
    if (c.stadium_id && !stadium.has(c.stadium_id)) err(`clubs/${c.id}`, `unknown stadium ${c.stadium_id}`)
    if (c.current_competition_id && !comp.has(c.current_competition_id)) err(`clubs/${c.id}`, `unknown competition ${c.current_competition_id}`)
    if (c.current_manager_id && !mgr.has(c.current_manager_id)) err(`clubs/${c.id}`, `unknown manager ${c.current_manager_id}`)
    if (c.typical_formation && !/^\d(-\d){1,4}$/.test(c.typical_formation)) err(`clubs/${c.id}`, `bad formation ${c.typical_formation}`)
  }
  dup('clubDirectory', d.clubDirectory)
  const seenQ = new Set<string>()
  for (const c of d.clubDirectory) {
    if (club.has(c.id)) err(`clubDirectory/${c.id}`, 'id clashes with a curated club')
    if (!country.has(c.country_id)) err(`clubDirectory/${c.id}`, `unknown country ${c.country_id}`)
    if (seenQ.has(c.wikidata)) err(`clubDirectory/${c.id}`, `duplicate wikidata ${c.wikidata}`)
    seenQ.add(c.wikidata)
  }
  for (const s of d.stadiums) if (!country.has(s.country_id)) err(`stadiums/${s.id}`, `unknown country ${s.country_id}`)
  for (const c of d.competitions) if (c.country_id && !country.has(c.country_id)) err(`competitions/${c.id}`, `unknown country ${c.country_id}`)
  for (const m of d.managers) if (m.nationality_id && !country.has(m.nationality_id)) err(`managers/${m.id}`, `unknown country ${m.nationality_id}`)
  for (const p of d.players) {
    if (!country.has(p.nationality_id)) err(`players/${p.id}`, `unknown country ${p.nationality_id}`)
    if (p.current_club_id && !club.has(p.current_club_id)) err(`players/${p.id}`, `unknown club ${p.current_club_id}`)
    for (const s of p.career) if (s.club_id && !club.has(s.club_id)) err(`players/${p.id}`, `career: unknown club ${s.club_id}`)
    if (p.is_retired && p.current_club_id) err(`players/${p.id}`, 'retired player has a current club')
  }
  for (const h of d.honours) if (!club.has(h.club_id)) err('honours', `unknown club ${h.club_id}`)
  for (const r of d.rivalries) for (const id of [r.club_a_id, r.club_b_id]) if (!club.has(id)) err('rivalries', `unknown club ${id}`)
  for (const t of d.clubTimeline) if (!club.has(t.club_id)) err('club_timeline', `unknown club ${t.club_id}`)
  const eras = ids(d.historyEras)
  for (const e of d.history) {
    if (!eras.has(e.era)) err(`history/${e.id}`, `unknown era ${e.era}`)
    for (const id of e.related_club_ids) if (!club.has(id)) err(`history/${e.id}`, `unknown club ${id}`)
    for (const id of e.related_competition_ids) if (!comp.has(id)) err(`history/${e.id}`, `unknown competition ${id}`)
  }
  for (const l of d.lessons) {
    for (const g of l.related_glossary_ids) if (!gloss.has(g)) err(`lessons/${l.id}`, `unknown glossary term ${g}`)
    l.quiz.forEach((q, i) => { if (q.answer < 0 || q.answer >= q.options.length) err(`lessons/${l.id}`, `quiz ${i}: answer out of range`) })
  }
  for (const g of d.glossary) for (const r of g.related_terms) if (!gloss.has(r)) err(`glossary/${g.id}`, `unknown related term ${r}`)
  void player; void lesson

  // Freshness: volatile collections only.
  for (const key of VOLATILE) {
    for (const row of d[key] as { id: string; as_of: string }[]) {
      const age = (today.getTime() - asOfEnd(row.as_of).getTime()) / 86_400_000
      if (Number.isNaN(age)) err(`${key}/${row.id}`, `unparseable as_of ${row.as_of}`)
      else if (age > STALE_FAIL_DAYS) err(`${key}/${row.id}`, `as_of ${row.as_of} is ${Math.round(age)} days old (limit ${STALE_FAIL_DAYS})`)
    }
  }
  const oldest = new Map<string, number>()
  for (const key of VOLATILE) for (const row of d[key] as { as_of: string }[]) {
    const age = (today.getTime() - asOfEnd(row.as_of).getTime()) / 86_400_000
    if (age > STALE_WARN_DAYS) oldest.set(key, (oldest.get(key) ?? 0) + 1)
  }
  for (const [k, n] of oldest) warn(k, `${n} record(s) are older than ${STALE_WARN_DAYS} days: re-verify current club/manager facts`)
  return issues
}
