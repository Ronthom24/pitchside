import type { Metadata } from 'next'
import Link from 'next/link'
import { competitions, getCountry, clubsInCompetition } from '@/lib/content'

export const metadata: Metadata = { title: 'Competitions', description: 'How each league and cup works, in plain language.' }

export default function Competitions() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Competitions</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">How each competition works</h1>
      <ul className="mt-8 grid gap-3 sm:grid-cols-2">
        {competitions.map((c) => (
          <li key={c.id}><Link href={`/competitions/${c.id}`} className="surface surface-hover block h-full p-5">
            <p className="text-xs uppercase tracking-wider text-chalk-500">{getCountry(c.country_id)?.name ?? 'International'} · {c.category.replace(/_/g, ' ')}</p>
            <p className="mt-1 font-display text-xl font-semibold text-chalk-50">{c.name}</p>
            {c.format_summary && <p className="mt-2 line-clamp-3 text-sm text-chalk-400">{c.format_summary}</p>}
            {clubsInCompetition(c.id).length > 0 && <p className="mt-2 text-xs text-grass-400">{clubsInCompetition(c.id).length} clubs on Pitchside</p>}
          </Link></li>
        ))}
      </ul>
    </div>
  )
}
