'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'

export interface GlossRow { id: string; term: string; category: string; short: string; long: string | null; example: string | null; related: { id: string; term: string }[] }

export default function GlossaryBrowser({ rows }: { rows: GlossRow[] }) {
  const [q, setQ] = useState('')
  const [cat, setCat] = useState('all')
  const cats = useMemo(() => ['all', ...new Set(rows.map((r) => r.category))], [rows])
  const shown = rows.filter((r) => (cat === 'all' || r.category === cat) && (!q || `${r.term} ${r.short}`.toLowerCase().includes(q.toLowerCase())))
  return (
    <div>
      <label className="block"><span className="sr-only">Search the glossary</span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search terms…" className="w-full max-w-md rounded-xl border border-white/15 bg-ink-900 px-4 py-2.5 text-chalk-50 placeholder:text-chalk-500" /></label>
      <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Category">
        {cats.map((c) => <button key={c} onClick={() => setCat(c)} aria-pressed={cat === c} className={`min-h-9 rounded-full px-3.5 text-sm capitalize ring-1 ${cat === c ? 'bg-grass-500 font-semibold text-pitch-950 ring-grass-400' : 'text-chalk-200 ring-white/15 hover:bg-white/5'}`}>{c}</button>)}
      </div>
      <dl className="mt-8 space-y-4">
        {shown.map((r) => (
          <div key={r.id} id={r.id} className="surface scroll-mt-20 p-5 target:border-grass-400">
            <dt className="font-display text-xl font-semibold text-chalk-50">{r.term} <span className="ml-2 align-middle text-xs font-normal uppercase tracking-wider text-chalk-500">{r.category}</span></dt>
            <dd className="mt-1 text-chalk-200">{r.short}</dd>
            {r.long && <dd className="mt-2 text-sm leading-relaxed text-chalk-400">{r.long}</dd>}
            {r.example && <dd className="mt-2 text-sm text-chalk-400"><span className="text-chalk-200">Example:</span> {r.example}</dd>}
            {r.related.length > 0 && <dd className="mt-3 flex flex-wrap gap-2">{r.related.map((t) => <Link key={t.id} href={`#${t.id}`} className="chip hover:border-grass-500/50">{t.term}</Link>)}</dd>}
          </div>
        ))}
        {shown.length === 0 && <p className="text-chalk-400">Nothing matches.</p>}
      </dl>
    </div>
  )
}
