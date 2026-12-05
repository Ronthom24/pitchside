import { NextResponse } from 'next/server'
import { clubs, clubDirectory, getCountry } from '@/lib/content'

const fold = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase()

export function GET(req: Request) {
  const q = fold(new URL(req.url).searchParams.get('q') ?? '').trim()
  if (q.length < 2) return NextResponse.json({ hits: [] })
  const hits: { id: string; name: string; country: string; city: string | null; league: string | null; rank: number }[] = []
  const consider = (id: string, name: string, countryId: string, city: string | null, league: string | null) => {
    const n = fold(name), c = fold(city ?? '')
    const rank = n === q ? 0 : n.startsWith(q) ? 1 : n.includes(q) ? 2 : c.includes(q) ? 3 : -1
    if (rank >= 0) hits.push({ id, name, country: getCountry(countryId)?.name ?? '', city, league, rank })
  }
  for (const c of clubs) consider(c.id, c.name, c.country_id, c.city, null)
  for (const c of clubDirectory) consider(c.id, c.name, c.country_id, c.city, c.league)
  hits.sort((a, b) => a.rank - b.rank || a.name.localeCompare(b.name))
  return NextResponse.json({ hits: hits.slice(0, 30).map(({ rank: _r, ...h }) => h) })
}
