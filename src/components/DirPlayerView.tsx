import Link from 'next/link'
import PlayerStatusBadge from '@/components/PlayerStatusBadge'
import type { DirPlayer } from '@/lib/players/db'
import { clubDirectory, clubs } from '@/lib/content'

const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null)
const years = (a: number | null, b: number | null) => (a || b ? `${a ?? '?'}–${b ?? 'present'}` : 'years not recorded')
const clubByWd = new Map<string, string>([...clubDirectory.map((c) => [c.wikidata, c.id] as [string, string])])
void clubs

export default function DirPlayerView({ p }: { p: DirPlayer }) {
  const facts: [string, string | null][] = [
    ['Born', fmtDate(p.birth_date)], ['Died', fmtDate(p.death_date)], ['Nationality', p.nationalities.join(', ') || null], ['Position', p.positions.join(', ') || null],
  ]
  const ld = { '@context': 'https://schema.org', '@type': 'Person', name: p.name, jobTitle: 'Footballer', sameAs: `https://www.wikidata.org/wiki/${p.wikidata}`, ...(p.birth_date ? { birthDate: p.birth_date } : {}), ...(p.death_date ? { deathDate: p.death_date } : {}) }
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <p className="eyebrow"><Link href="/players/browse">Players</Link></p>
      <div className="mt-1 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-4xl font-semibold text-chalk-50 sm:text-5xl">{p.name}</h1>
        <PlayerStatusBadge status={p.status} />
      </div>
      <p className="mt-2 text-sm text-chalk-400">{p.status_basis}</p>
      {p.status === 'active' && p.current_club && <p className="mt-2 text-chalk-200">Last club on record: {p.current_club}</p>}
      <dl className="mt-8 grid gap-3 sm:grid-cols-2">
        {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="surface p-4"><dt className="text-xs uppercase tracking-wide text-chalk-500">{k}</dt><dd className="mt-1 text-chalk-50">{v}</dd></div>)}
      </dl>
      {p.career.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Club career</h2>
          <ol className="mt-4 space-y-2">
            {p.career.map((s, i) => { const id = clubByWd.get(s.wd); return (
              <li key={i} className="surface flex items-baseline justify-between gap-3 p-3 text-sm">
                <span className="min-w-0 truncate text-chalk-50">{id ? <Link href={`/clubs/${id}`} className="text-grass-400 underline underline-offset-2">{s.club}</Link> : s.club}</span>
                <span className="shrink-0 text-chalk-400">{years(s.from, s.to)}</span>
              </li>) })}
          </ol></section>
      )}
      {p.national_teams.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">International</h2>
          <ol className="mt-4 space-y-2">{p.national_teams.map((s, i) => <li key={i} className="surface flex items-baseline justify-between gap-3 p-3 text-sm"><span className="min-w-0 truncate text-chalk-50">{s.team}</span><span className="shrink-0 text-chalk-400">{years(s.from, s.to)}</span></li>)}</ol></section>
      )}
      <p className="mt-10 text-xs text-chalk-500">Data: <a href={`https://www.wikidata.org/wiki/${p.wikidata}`} className="underline underline-offset-2" rel="noopener">Wikidata {p.wikidata}</a> (CC0), as of {p.as_of}. Wikidata is community-edited and can lag behind transfers and retirements.</p>
    </article>
  )
}
