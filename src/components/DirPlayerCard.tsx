import Link from 'next/link'
import PlayerStatusBadge from '@/components/PlayerStatusBadge'
import type { DirPlayerRow } from '@/lib/players/db'

export default function DirPlayerCard({ p }: { p: DirPlayerRow }) {
  const born = p.birth_date?.slice(0, 4)
  return (
    <li className="min-w-0"><Link href={`/players/${p.slug}`} className="surface surface-hover block h-full p-3">
      <span className="flex items-start justify-between gap-2"><span className="min-w-0 truncate font-semibold text-chalk-50">{p.name}</span><PlayerStatusBadge status={p.status} /></span>
      <span className="mt-1 block truncate text-xs text-chalk-400">{[p.positions[0], p.nationalities[0], born ? `b. ${born}` : null].filter(Boolean).join(' · ') || 'Details not on record'}</span>
      {p.status === 'active' && p.current_club && <span className="block truncate text-xs text-chalk-500">{p.current_club}</span>}
    </Link></li>
  )
}
