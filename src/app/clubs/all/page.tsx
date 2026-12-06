import type { Metadata } from 'next'
import Link from 'next/link'
import ClubSearch from '@/components/ClubSearch'
import { clubs, clubDirectory, dataset } from '@/lib/content'

export const metadata: Metadata = { title: 'Every club, by country', description: 'Football clubs across Europe, India, the United States and Saudi Arabia, by country, with a search across all of them.', alternates: { canonical: '/clubs/all' } }

export default function AllClubs() {
  const counts = new Map<string, number>()
  for (const c of [...clubs, ...clubDirectory]) counts.set(c.country_id, (counts.get(c.country_id) ?? 0) + 1)
  const rows = dataset.countries.filter((c) => counts.has(c.id)).sort((a, b) => (counts.get(b.id) ?? 0) - (counts.get(a.id) ?? 0) || a.name.localeCompare(b.name))
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Clubs</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">{(clubs.length + clubDirectory.length).toLocaleString('en-GB')} clubs, by country</h1>
      <p className="mt-3 max-w-2xl text-chalk-400">Europe, India, the United States and Saudi Arabia. A few dozen are written up in depth (see <Link href="/clubs" className="text-grass-400 underline underline-offset-2">explained clubs</Link>). The rest are listed from Wikidata with only the facts it holds: where it is blank, we leave it blank.</p>
      <div className="mt-8"><ClubSearch /></div>
      <ul className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {rows.map((c) => (
          <li key={c.id}><Link href={`/clubs/country/${c.id}`} className="surface surface-hover flex items-center justify-between gap-3 p-4">
            <span className="min-w-0 truncate font-semibold text-chalk-50"><span aria-hidden className="mr-2">{c.flag_emoji}</span>{c.name}</span>
            <span className="shrink-0 text-sm text-chalk-400">{counts.get(c.id)}</span>
          </Link></li>
        ))}
      </ul>
    </div>
  )
}
