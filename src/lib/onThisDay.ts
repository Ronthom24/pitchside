export interface Dated { id: string; year: number; month: number; day: number; title: string; summary: string }

const key = (m: number, d: number) => m * 100 + d
/** Events on a given month/day, oldest first; if none, the next three dated events later in the year (wrapping). */
export function onThisDay(events: Dated[], month: number, day: number): { today: Dated[]; next: Dated[] } {
  const today = events.filter((e) => e.month === month && e.day === day).sort((a, b) => a.year - b.year)
  if (today.length) return { today, next: [] }
  const k = key(month, day)
  const ahead = [...events].sort((a, b) => ((key(a.month, a.day) - k + 1232) % 1232) - ((key(b.month, b.day) - k + 1232) % 1232) || a.year - b.year)
  return { today: [], next: ahead.slice(0, 3) }
}
