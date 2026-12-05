import type { Metadata } from 'next'
import Link from 'next/link'
import { getStandings } from '@/lib/football/data'
import { RULES } from '@/lib/football/standings'
import { COMPETITION_NAMES } from '@/lib/football/provider'

export const revalidate = 900
export const metadata: Metadata = { title: 'Title races and relegation, explained', description: 'The league table in plain language: who is in the title race, who is fighting relegation.' }

export default async function Context() {
  const codes = Object.keys(RULES)
  const have = await Promise.all(codes.map(async (c) => ({ c, s: (await getStandings(c)).snap })))
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Context</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">The table, in plain language</h1>
      <ul className="mt-8 space-y-3">{have.map(({ c, s }) => (
        <li key={c}>{s ? <Link href={`/context/${c}`} className="surface surface-hover block p-5"><span className="font-semibold text-chalk-50">{COMPETITION_NAMES[c]}</span></Link>
          : <div className="surface p-5 opacity-60"><span className="font-semibold text-chalk-50">{COMPETITION_NAMES[c]}</span><span className="ml-2 text-sm text-chalk-500">no table stored yet</span></div>}</li>))}</ul>
    </div>
  )
}
