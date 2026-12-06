'use client'

import { useState } from 'react'
import PositionsPitch from '@/components/PositionsPitch'
import { POSITIONS } from '@/content/positions'

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return <div><h3 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-grass-400">{title}</h3>{children}</div>
}
const list = 'list-disc space-y-1 pl-4 text-[13px] leading-snug text-chalk-300'

export default function PositionsExplorer() {
  const [selected, setSelected] = useState<string>('ST')
  const pos = POSITIONS.find((p) => p.code === selected)
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1.45fr_1fr]">
      <div>
        <PositionsPitch positions={POSITIONS} selected={selected} onSelect={setSelected} />
        <p className="mt-2 text-xs text-chalk-400">The team attacks from left to right. Tap a position.</p>
      </div>
      {pos && (
        <div className="surface p-5" aria-live="polite">
          <p className="eyebrow">{pos.group}</p>
          <h2 className="mb-1 font-display text-3xl font-semibold text-chalk-50">{pos.name}</h2>
          <p className="mb-4 text-sm text-chalk-200">{pos.whereTheyPlay}</p>
          <div className="mb-4 grid grid-cols-2 gap-x-5 gap-y-4">
            <Block title="Without the ball"><ul className={list}>{pos.defensiveResponsibilities.map((d) => <li key={d}>{d}</li>)}</ul></Block>
            <Block title="With the ball"><ul className={list}>{pos.attackingResponsibilities.map((d) => <li key={d}>{d}</li>)}</ul></Block>
          </div>
          <div className="space-y-3 border-t border-white/10 pt-4">
            <Block title="Typical attributes"><div className="flex flex-wrap gap-1.5">{pos.typicalAttributes.map((a) => <span key={a} className="chip">{a}</span>)}</div></Block>
            <Block title="Variations"><p className="text-[13px] leading-snug text-chalk-300">{pos.variations}</p></Block>
            <Block title="Famous examples"><div className="flex flex-wrap gap-1.5">{pos.famousExamples.map((f) => <span key={f} className="chip !text-grass-400">{f}</span>)}</div></Block>
          </div>
        </div>
      )}
    </div>
  )
}
