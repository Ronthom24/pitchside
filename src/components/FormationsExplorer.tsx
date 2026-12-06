'use client'

import { useState } from 'react'
import FormationPitch from '@/components/FormationPitch'
import { FORMATIONS } from '@/content/formations'

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-grass-400">{title}</h3>{children}</div>
}
const list = 'list-disc space-y-1 pl-4 text-[13px] leading-snug text-chalk-300'
const para = 'text-[13px] leading-snug text-chalk-300'

export default function FormationsExplorer({ initial = '4-3-3' }: { initial?: string }) {
  const [id, setId] = useState(FORMATIONS.some((f) => f.id === initial) ? initial : FORMATIONS[0].id)
  const [compareId, setCompareId] = useState('')
  const active = FORMATIONS.find((f) => f.id === id)!
  const compare = FORMATIONS.find((f) => f.id === compareId)
  return (
    <div>
      <div className="mb-5 flex flex-wrap gap-1.5" role="group" aria-label="Formation">
        {FORMATIONS.map((f) => (
          <button key={f.id} onClick={() => { setId(f.id); setCompareId('') }} aria-pressed={active.id === f.id}
            className={`min-h-10 rounded-full px-3.5 text-sm font-semibold ring-1 transition-colors ${active.id === f.id ? 'bg-grass-500 text-pitch-950 ring-grass-400' : 'text-chalk-200 ring-white/15 hover:bg-white/5'}`}>{f.name}</button>
        ))}
      </div>
      {compare ? (
        <div className="grid gap-5 lg:grid-cols-2">
          {[active, compare].map((f) => (
            <div key={f.id}><p className="mb-2 font-display text-xl text-chalk-50">{f.name}</p><FormationPitch players={f.players} /><p className="mt-2 text-[13px] text-chalk-300">{f.shapeSummary}</p></div>
          ))}
          <button onClick={() => setCompareId('')} className="justify-self-start text-sm text-grass-400 lg:col-span-2">← Back to {active.name} details</button>
        </div>
      ) : (
        <div className="grid items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
          <FormationPitch players={active.players} />
          <div className="surface p-5" aria-live="polite">
            <div className="mb-1 flex flex-wrap items-baseline justify-between gap-3">
              <h2 className="font-display text-3xl font-semibold text-chalk-50">{active.name}</h2>
              <label className="text-sm text-chalk-400">Compare with{' '}
                <select value={compareId} onChange={(e) => setCompareId(e.target.value)} className="ml-1 rounded-lg bg-pitch-800 px-2 py-1 text-chalk-50 ring-1 ring-white/10">
                  <option value="">choose…</option>
                  {FORMATIONS.filter((f) => f.id !== active.id).map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
                </select>
              </label>
            </div>
            <p className="mb-4 text-sm text-chalk-200">{active.shapeSummary}</p>
            <div className="mb-4 grid grid-cols-2 gap-x-5 gap-y-4">
              <Block title="Strengths"><ul className={list}>{active.strengths.map((s) => <li key={s}>{s}</li>)}</ul></Block>
              <Block title="Weaknesses"><ul className={list}>{active.weaknesses.map((s) => <li key={s}>{s}</li>)}</ul></Block>
            </div>
            <div className="space-y-3 border-t border-white/10 pt-4">
              <Block title="Build-up"><p className={para}>{active.buildUp}</p></Block>
              <Block title="Pressing"><p className={para}>{active.pressing}</p></Block>
              <Block title="Famous users"><p className={para}>{active.famousUsers}</p></Block>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
