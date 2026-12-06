'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import ClubBadge, { type BadgeClub } from '@/components/ClubBadge'

export interface ClubRow extends BadgeClub { nickname: string | null; city: string; country: string; competition: string | null; competitionId: string | null }

export default function ClubsBrowser({ rows, competitions }: { rows: ClubRow[]; competitions: { id: string; name: string }[] }) {
  const [comp, setComp] = useState('all')
  const [q, setQ] = useState('')
  const shown = useMemo(() => rows.filter((r) => (comp === 'all' || r.competitionId === comp) && (!q || `${r.name} ${r.nickname ?? ''} ${r.city}`.toLowerCase().includes(q.toLowerCase()))), [rows, comp, q])
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter by competition">
        {[{ id: 'all', name: 'All' }, ...competitions].map((c) => (
          <button key={c.id} onClick={() => setComp(c.id)} aria-pressed={comp === c.id}
            className={`min-h-9 rounded-full px-3.5 text-sm ring-1 ${comp === c.id ? 'bg-grass-500 font-semibold text-pitch-950 ring-grass-400' : 'text-chalk-200 ring-white/15 hover:bg-white/5'}`}>{c.name}</button>
        ))}
      </div>
      <label className="mt-4 block"><span className="sr-only">Search clubs</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search clubs, cities, nicknames…" className="w-full max-w-md rounded-xl border border-white/15 bg-ink-900 px-4 py-2.5 text-chalk-50 placeholder:text-chalk-500" /></label>
      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {shown.map((c) => (
          <li key={c.id} className="min-w-0"><Link href={`/clubs/${c.id}`} className="surface surface-hover flex h-full items-center gap-4 p-4">
            <ClubBadge club={c} size={52} />
            <span className="min-w-0"><span className="block truncate font-semibold text-chalk-50">{c.name}</span><span className="block truncate text-sm text-chalk-400">{c.nickname ? `${c.nickname} · ` : ''}{c.city}, {c.country}</span>{c.competition && <span className="mt-1 block text-xs text-grass-400">{c.competition}</span>}</span>
          </Link></li>
        ))}
        {shown.length === 0 && <li className="text-chalk-400">No clubs match.</li>}
      </ul>
    </div>
  )
}
