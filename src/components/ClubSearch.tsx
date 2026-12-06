'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'

interface Hit { id: string; name: string; country: string; city: string | null; league: string | null }

export default function ClubSearch() {
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<Hit[] | null>(null)
  useEffect(() => {
    if (q.trim().length < 2) { setHits(null); return }
    const ctl = new AbortController()
    const t = setTimeout(() => {
      fetch(`/api/clubs?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal }).then((r) => r.json()).then((j: { hits: Hit[] }) => setHits(j.hits)).catch(() => {})
    }, 200)
    return () => { clearTimeout(t); ctl.abort() }
  }, [q])
  return (
    <div>
      <label className="block"><span className="sr-only">Search every club</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search any club by name or city…" className="w-full max-w-md rounded-xl border border-black/15 bg-ink-900 px-4 py-2.5 text-chalk-50 placeholder:text-chalk-500" /></label>
      {hits && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2" aria-live="polite">
          {hits.map((h) => (
            <li key={h.id} className="min-w-0"><Link href={`/clubs/${h.id}`} className="surface surface-hover block p-3">
              <span className="block truncate font-semibold text-chalk-50">{h.name}</span>
              <span className="block truncate text-xs text-chalk-400">{[h.city, h.country, h.league].filter(Boolean).join(' · ')}</span>
            </Link></li>
          ))}
          {hits.length === 0 && <li className="text-chalk-400">No club found. We list clubs that have a Wikidata record and a Wikipedia article.</li>}
        </ul>
      )}
    </div>
  )
}
