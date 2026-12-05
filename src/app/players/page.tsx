import type { Metadata } from 'next'
import Link from 'next/link'
import { players, getClub, getCountry } from '@/lib/content'

export const metadata: Metadata = { title: 'Players', description: 'Players past and present: career timelines and what makes each one distinctive.' }

export default function Players() {
  const sorted = [...players].sort((a, b) => a.name.localeCompare(b.name))
  const women = sorted.filter((p) => p.women), men = sorted.filter((p) => !p.women)
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Players</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">{players.length} players, explained</h1>
      <p className="mt-3 text-chalk-400">Looking for someone else? <Link href="/players/browse" className="text-grass-400 underline underline-offset-2">Search every player</Link>, active and retired.</p>
      <h2 className="mt-8 font-display text-2xl font-semibold text-chalk-50">Men&apos;s football</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {men.map((p) => (
          <li key={p.id}><Link href={`/players/${p.id}`} className="surface surface-hover block h-full p-4">
            <p className="font-semibold text-chalk-50">{p.name}</p>
            <p className="text-sm text-chalk-400">{p.position} · {getCountry(p.nationality_id)?.name}{p.is_retired ? ' · retired' : p.current_club_id ? ` · ${getClub(p.current_club_id)?.short_name}` : ''}</p>
            {p.playing_style && <p className="mt-2 line-clamp-2 text-sm text-chalk-400">{p.playing_style}</p>}
          </Link></li>
        ))}
      </ul>
      <h2 className="mt-12 font-display text-2xl font-semibold text-chalk-50">Women&apos;s football</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {women.map((p) => (
          <li key={p.id}><Link href={`/players/${p.id}`} className="surface surface-hover block h-full p-4">
            <p className="font-semibold text-chalk-50">{p.name}</p>
            <p className="text-sm text-chalk-400">{p.position} · {getCountry(p.nationality_id)?.name}{p.is_retired ? ' · retired' : p.current_club_id ? ` · ${getClub(p.current_club_id)?.short_name}` : ''}</p>
            {p.playing_style && <p className="mt-2 line-clamp-2 text-sm text-chalk-400">{p.playing_style}</p>}
          </Link></li>
        ))}
      </ul>
    </div>
  )
}
