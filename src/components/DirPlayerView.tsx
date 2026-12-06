import Link from 'next/link'
import PlayerStatusBadge from '@/components/PlayerStatusBadge'
import type { DirPlayer } from '@/lib/players/db'
import { clubDirectory, clubs } from '@/lib/content'

const fmtDate = (d: string | null) => (d ? new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null)
const years = (a: number | null, b: number | null) => (a || b ? `${a ?? '?'}–${b ?? 'present'}` : 'years not recorded')
const clubByWd = new Map<string, string>([...clubDirectory.map((c) => [c.wikidata, c.id] as [string, string])])
void clubs

export default function DirPlayerView({ p }: { p: DirPlayer }) {
  const ld = { '@context': 'https://schema.org', '@type': 'Person', name: p.name, jobTitle: 'Footballer', sameAs: `https://www.wikidata.org/wiki/${p.wikidata}`, ...(p.birth_date ? { birthDate: p.birth_date } : {}), ...(p.death_date ? { deathDate: p.death_date } : {}) }
  const by = p.birth_date ? Number(p.birth_date.slice(0, 4)) : null
  const dy = p.death_date ? Number(p.death_date.slice(0, 4)) : null
  const age = by ? (dy ?? new Date().getFullYear()) - by : null
  const first = p.career.find((s) => s.from)?.from ?? null
  const tiles: [string, string | null][] = [
    [dy ? 'Lived' : 'Age', age !== null ? (dy ? `${by}–${dy}` : String(age)) : null],
    ['Clubs', p.career.length ? String(new Set(p.career.map((s) => s.wd)).size) : null],
    ['National teams', p.national_teams.length ? String(new Set(p.national_teams.map((s) => s.wd)).size) : null],
    ['First pro club', first ? String(first) : null],
  ]
  const facts: [string, string | null][] = [
    ['Born', fmtDate(p.birth_date)], ['Died', fmtDate(p.death_date)], ['Nationality', p.nationalities.join(', ') || null], ['Position', p.positions.join(', ') || null],
  ]
  return (
    <article className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <p className="eyebrow"><Link href="/players/browse">Players</Link></p>
      <header className="surface on-dark mt-4 overflow-hidden p-6 sm:p-9">
        <div className="flex flex-wrap items-center gap-3">
          <PlayerStatusBadge status={p.status} />
          {p.nationalities[0] && <span className="chip">{p.nationalities.join(' · ')}</span>}
          {p.positions[0] && <span className="chip">{p.positions[0]}</span>}
        </div>
        <h1 className="mt-4 text-5xl font-extrabold leading-[0.95] text-chalk-50 sm:text-7xl">{p.name}</h1>
        {p.status === 'active' && p.current_club && <p className="mt-4 text-xl text-chalk-200">Last club on record: <strong className="text-flood-400">{p.current_club}</strong></p>}
        <p className="mt-3 max-w-2xl text-sm text-chalk-400">{p.status_basis}</p>
        <dl className="mt-8 grid grid-cols-2 gap-4 border-t border-white/15 pt-6 sm:grid-cols-4">
          {tiles.filter(([, v]) => v).map(([k, v]) => <div key={k}><dd className="font-display text-4xl font-extrabold text-flood-400">{v}</dd><dt className="mt-1 text-xs uppercase tracking-wider text-chalk-400">{k}</dt></div>)}
        </dl>
      </header>
      <dl className="mt-6 grid gap-4 sm:grid-cols-2">
        {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="rounded-xl border-2 border-chalk-50 bg-white p-4"><dt className="text-xs font-bold uppercase tracking-wider text-chalk-500">{k}</dt><dd className="mt-1 font-semibold text-chalk-50">{v}</dd></div>)}
      </dl>
      <div className="mt-10 grid gap-10 md:grid-cols-[1.4fr_1fr]">
        {p.career.length > 0 && (
          <section><h2 className="text-3xl font-extrabold text-chalk-50">Club career</h2>
            <ol className="mt-5 border-l-4 border-chalk-50 pl-5">
              {p.career.map((s, i) => { const id = clubByWd.get(s.wd); return (
                <li key={i} className="relative pb-5">
                  <span className="absolute -left-[1.85rem] top-1.5 size-3.5 rounded-full border-2 border-chalk-50 bg-flood-400" />
                  <p className="text-sm font-bold text-grass-400">{years(s.from, s.to)}</p>
                  <p className="text-lg font-bold text-chalk-50">{id ? <Link href={`/clubs/${id}`} className="underline underline-offset-4 hover:text-flood-500">{s.club}</Link> : s.club}</p>
                </li>) })}
            </ol></section>
        )}
        {p.national_teams.length > 0 && (
          <section><h2 className="text-3xl font-extrabold text-chalk-50">International</h2>
            <ol className="mt-5 space-y-3">{p.national_teams.map((s, i) => <li key={i} className="rounded-xl border-2 border-chalk-50 bg-white p-3"><p className="font-bold text-chalk-50">{s.team}</p><p className="text-sm text-chalk-400">{years(s.from, s.to)}</p></li>)}</ol></section>
        )}
      </div>
      <p className="mt-12 text-xs text-chalk-500">Data: <a href={`https://www.wikidata.org/wiki/${p.wikidata}`} className="underline underline-offset-2" rel="noopener">Wikidata {p.wikidata}</a> (CC0), as of {p.as_of}. Wikidata is community-edited and can lag behind transfers and retirements.</p>
    </article>
  )
}
