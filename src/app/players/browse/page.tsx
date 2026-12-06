import type { Metadata } from 'next'
import Link from 'next/link'
import DirPlayerCard from '@/components/DirPlayerCard'
import PlayerSearch from '@/components/PlayerSearch'
import { browsePlayers, playerDbConfigured, PAGE_SIZE, STATUS_LABEL } from '@/lib/players/db'
import { dataset } from '@/lib/content'

export const metadata: Metadata = { title: 'Every player', description: 'Footballers past and present, active and retired, with career histories.', alternates: { canonical: '/players/browse' } }
export const revalidate = 3600

export default async function Browse({ searchParams }: { searchParams: Promise<{ country?: string; status?: string; page?: string }> }) {
  const sp = await searchParams
  const page = Math.max(1, Number(sp.page) || 1)
  const nationality = dataset.countries.find((c) => c.id === sp.country)?.name
  const status = sp.status && sp.status in STATUS_LABEL ? sp.status : undefined
  if (!playerDbConfigured()) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="font-display text-4xl font-semibold text-chalk-50">Every player</h1>
        <p className="mt-4 text-chalk-400">The full player directory is not connected on this deployment yet. The <Link href="/players" className="text-grass-400 underline underline-offset-2">written-up players</Link> are still available.</p>
      </div>
    )
  }
  const { rows, total } = await browsePlayers({ nationality, status, page })
  const q = (extra: Record<string, string | undefined>) => {
    const p = new URLSearchParams(); const m = { country: sp.country, status, ...extra }
    for (const [k, v] of Object.entries(m)) if (v) p.set(k, v)
    const s = p.toString(); return `/players/browse${s ? `?${s}` : ''}`
  }
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE))
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow"><Link href="/players">Players</Link></p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Every player</h1>
      <p className="mt-3 max-w-2xl text-chalk-400">Active and retired footballers from Wikidata, most widely documented first. Status comes from the data and its basis is on each profile; where Wikidata cannot tell, we say &ldquo;status unconfirmed&rdquo;.</p>
      <div className="mt-6"><PlayerSearch /></div>
      <div className="mt-8 flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {[['', 'All'], ...Object.entries(STATUS_LABEL)].map(([k, l]) => (
          <Link key={k} href={q({ status: k || undefined, page: undefined })} aria-current={(status ?? '') === k ? 'true' : undefined}
            className={`rounded-full px-3.5 py-1.5 text-sm ring-1 ${(status ?? '') === k ? 'bg-grass-500 font-semibold text-pitch-950 ring-grass-400' : 'text-chalk-200 ring-white/15 hover:bg-white/5'}`}>{l}</Link>
        ))}
      </div>
      {nationality && <p className="mt-4 text-sm text-chalk-400">Nationality: {nationality} · <Link href={q({ country: undefined })} className="text-grass-400 underline underline-offset-2">clear</Link></p>}
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map((p) => <DirPlayerCard key={p.slug} p={p} />)}{rows.length === 0 && <li className="text-chalk-400">No players match.</li>}</ul>
      <nav className="mt-8 flex items-center gap-4 text-sm" aria-label="Pagination">
        {page > 1 && <Link href={q({ page: String(page - 1) })} className="text-grass-400 underline underline-offset-2">Previous</Link>}
        <span className="text-chalk-400">Page {page} of {pages.toLocaleString('en-GB')}</span>
        {page < pages && <Link href={q({ page: String(page + 1) })} className="text-grass-400 underline underline-offset-2">Next</Link>}
      </nav>
    </div>
  )
}
