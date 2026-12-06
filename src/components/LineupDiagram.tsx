'use client'

import PitchSurface from './PitchSurface'
import { formationLayout, ROW_ROLE } from '@/lib/football/lineup'
import type { LineupSide } from '@/lib/football/types'

/** Draws a formation from real lineup data when we have it, or from the club's usual shape (clearly labelled). */
export default function LineupDiagram({ team, formation, players, typical }: { team: string; formation: string | null; players?: LineupSide['players']; typical?: boolean }) {
  const spots = formationLayout(formation)
  if (!spots) return null
  const named = players && players.length === 11 ? players : null
  return (
    <figure>
      <figcaption className="mb-2 flex flex-wrap items-baseline gap-2"><span className="font-semibold text-chalk-50">{team}</span><span className="chip">{formation}</span>{typical && <span className="text-xs text-chalk-500">usual shape, not today&apos;s confirmed lineup</span>}</figcaption>
      <div className="on-dark relative aspect-[560/363] w-full overflow-hidden rounded-2xl ring-1 ring-white/30" role="img" aria-label={`${team} lined up in a ${formation}`}>
        <PitchSurface />
        {spots.map((s, i) => (
          <div key={i} className="absolute flex size-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-2 border-grass-400 bg-grass-500 text-[11px] font-bold text-pitch-950 sm:size-10"
            style={{ left: `${(0.04 + s.y * 0.92) * 100}%`, top: `${s.x * 100}%` }} title={named?.[i]?.name}>
            {named?.[i]?.shirt ?? (s.row === 'GK' ? 'GK' : '')}
          </div>
        ))}
      </div>
      {named && <p className="mt-2 text-xs text-chalk-400">{named.map((p) => p.name).join(' · ')}</p>}
      <dl className="mt-3 grid gap-2 text-sm sm:grid-cols-2">
        {(['DEF', 'MID', 'ATT'] as const).filter((r) => spots.some((s) => s.row === r)).map((r) => (
          <div key={r}><dt className="font-semibold text-chalk-200">{ROW_ROLE[r].label} <span className="font-normal text-chalk-500">({spots.filter((s) => s.row === r).length})</span></dt><dd className="text-chalk-400">{ROW_ROLE[r].text}</dd></div>
        ))}
      </dl>
    </figure>
  )
}
