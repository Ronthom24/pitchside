'use client'

import { useEffect, useState } from 'react'
import DirPlayerCard from '@/components/DirPlayerCard'
import type { DirPlayerRow } from '@/lib/players/db'

export default function PlayerSearch() {
  const [q, setQ] = useState('')
  const [hits, setHits] = useState<DirPlayerRow[] | null>(null)
  useEffect(() => {
    if (q.trim().length < 2) { setHits(null); return }
    const ctl = new AbortController()
    const t = setTimeout(() => {
      fetch(`/api/players?q=${encodeURIComponent(q.trim())}`, { signal: ctl.signal }).then((r) => r.json()).then((j: { hits: DirPlayerRow[] }) => setHits(j.hits)).catch(() => {})
    }, 250)
    return () => { clearTimeout(t); ctl.abort() }
  }, [q])
  return (
    <div>
      <label className="block"><span className="sr-only">Search every player</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search any player by name…" className="w-full max-w-md rounded-xl border border-black/15 bg-ink-900 px-4 py-2.5 text-chalk-50 placeholder:text-chalk-500" /></label>
      {hits && (
        <ul className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {hits.map((h) => <DirPlayerCard key={h.slug} p={h} />)}
          {hits.length === 0 && <li className="text-chalk-400">No player found.</li>}
        </ul>
      )}
    </div>
  )
}
