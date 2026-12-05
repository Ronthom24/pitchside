import type { Metadata } from 'next'
import Link from 'next/link'
import { classics } from '@/lib/classics'
import StatsBombCredit from '@/components/StatsBombCredit'

export const metadata: Metadata = { title: 'Classic matches, explained', description: 'Shot maps, expected goals and passing networks for famous finals, explained for beginners.' }

export default function Classics() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Classics</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Famous matches, explained</h1>
      <p className="mt-3 text-chalk-400">Shot maps and passing networks from historic matches show <em>why</em> they went the way they did. All data here is historic, from openly licensed StatsBomb event data.</p>
      <ul className="mt-8 space-y-3">{classics.map((c) => (
        <li key={c.id}><Link href={`/classics/${c.id}`} className="surface surface-hover block p-5"><p className="text-xs uppercase tracking-wider text-chalk-500">{c.competition} {c.season} · {c.stage} · {c.date}</p><p className="mt-1 font-display text-xl font-semibold text-chalk-50">{c.title}</p></Link></li>))}</ul>
      <StatsBombCredit />
    </div>
  )
}
