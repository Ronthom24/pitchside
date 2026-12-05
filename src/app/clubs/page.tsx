import type { Metadata } from 'next'
import Link from 'next/link'
import ClubsBrowser, { type ClubRow } from '@/components/ClubsBrowser'
import { clubs, getCountry, getCompetition } from '@/lib/content'

export const metadata: Metadata = { title: 'Clubs', description: 'Clubs from Europe’s top leagues, South America, MLS and the Indian Super League, each explained.' }

export default function Clubs() {
  const rows: ClubRow[] = clubs.map((c) => ({
    id: c.id, name: c.name, short_name: c.short_name, primary_color: c.primary_color, secondary_color: c.secondary_color, nickname: c.nickname, city: c.city,
    country: getCountry(c.country_id)?.name ?? '', competition: getCompetition(c.current_competition_id ?? '')?.name ?? null, competitionId: c.current_competition_id,
  }))
  const comps = [...new Set(clubs.map((c) => c.current_competition_id).filter((x): x is string => !!x))].map((id) => ({ id, name: getCompetition(id)!.name }))
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Clubs</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">{clubs.length} clubs, explained</h1>
      <p className="mt-3 max-w-2xl text-chalk-400">Including the Indian Super League. Looking for another club? <Link href="/clubs/all" className="text-grass-400 underline underline-offset-2">Browse every club by country</Link>. Not sure where to start? <a href="/start" className="text-grass-400 underline underline-offset-2">Answer six questions</a> and we will suggest a few.</p>
      <div className="mt-8"><ClubsBrowser rows={rows} competitions={comps} /></div>
    </div>
  )
}
