import type { Metadata } from 'next'
import { history, dataset, getClub } from '@/lib/content'
import Link from 'next/link'

export const metadata: Metadata = { title: 'History of football', description: 'A timeline of the game: codified rules, first leagues, World Cups and the modern era.' }

export default function History() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="eyebrow">History</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">How the game got here</h1>
      {dataset.historyEras.map((era) => {
        const events = history.filter((e) => e.era === era.id).sort((a, b) => a.year - b.year)
        return (
          <section key={era.id} className="mt-12" aria-labelledby={era.id}>
            <p className="eyebrow">{era.years}</p>
            <h2 id={era.id} className="font-display text-2xl font-semibold text-chalk-50">{era.label}</h2>
            <p className="mt-1 text-sm text-chalk-400">{era.blurb}</p>
            <ol className="mt-4 border-l border-black/10 pl-5">
              {events.map((e) => (
                <li key={e.id} className="relative pb-5"><span className="absolute -left-[1.62rem] top-1.5 size-2.5 rounded-full bg-grass-400" />
                  <p className="text-sm font-semibold text-grass-400">{e.year}</p><p className="font-semibold text-chalk-50">{e.title}</p><p className="mt-0.5 text-sm text-chalk-400">{e.summary}</p>
                  {e.related_club_ids.length > 0 && <p className="mt-1 text-xs">{e.related_club_ids.map((id) => getClub(id)).filter((c) => !!c).map((c) => <Link key={c!.id} href={`/clubs/${c!.id}`} className="mr-2 text-grass-400">{c!.name}</Link>)}</p>}
                </li>
              ))}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
