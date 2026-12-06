// Player status from Wikidata facts. Wikidata rarely closes old club statements, so "active" is never assumed
// from an open statement alone: it needs a recent start. Every result carries a plain-language reason.
export type PlayerStatus = 'active' | 'retired' | 'deceased' | 'unconfirmed'
export interface Stint { club: string; wd: string; from: number | null; to: number | null }
export interface StatusInput {
  birth: string | null; death: string | null; workEnd: number | null
  clubs: Stint[]      // club stints, any order
  year: number        // "now", injected for tests
}

export function deriveStatus(i: StatusInput): { status: PlayerStatus; basis: string; current: Stint | null } {
  const open = i.clubs.filter((s) => s.to === null).sort((a, b) => (b.from ?? 0) - (a.from ?? 0))
  const latestOpen = open[0] ?? null
  const ended = i.clubs.filter((s) => s.to !== null).sort((a, b) => (b.to ?? 0) - (a.to ?? 0))
  const lastEnd = ended[0]?.to ?? null
  const age = i.birth ? i.year - Number(i.birth.slice(0, 4)) : null

  if (i.death) return { status: 'deceased', basis: `Died ${i.death}`, current: null }
  if (i.workEnd) return { status: 'retired', basis: `Career ended ${i.workEnd} (Wikidata)`, current: null }
  if (latestOpen) {
    if (age !== null && age >= 46) return { status: 'retired', basis: `Inferred: aged ${age}, last club statement never closed on Wikidata`, current: null }
    if (latestOpen.from !== null && latestOpen.from >= i.year - 4) return { status: 'active', basis: `Club statement open since ${latestOpen.from} (Wikidata, not independently confirmed)`, current: latestOpen }
    if (age !== null && age >= 41) return { status: 'retired', basis: `Inferred: aged ${age}, last club statement began ${latestOpen.from ?? 'in an unknown year'} and was never closed on Wikidata`, current: null }
    return { status: 'unconfirmed', basis: `Club statement open since ${latestOpen.from ?? 'an unknown year'} on Wikidata, probably out of date`, current: null }
  }
  if (lastEnd !== null) {
    if (lastEnd <= i.year - 2) return { status: 'retired', basis: `Inferred: last club stint ended ${lastEnd}, nothing recorded since`, current: null }
    return { status: 'unconfirmed', basis: `Last club stint ended ${lastEnd}: retired or between clubs`, current: null }
  }
  if (age !== null && age >= 41) return { status: 'retired', basis: `Inferred from age ${age}; no club history recorded`, current: null }
  return { status: 'unconfirmed', basis: 'No club history recorded on Wikidata', current: null }
}
