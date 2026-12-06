'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { useUserState } from '@/lib/state/store'
import type { FixtureListItem } from '@/lib/football/data'
import { COMPETITION_NAMES } from '@/lib/football/provider'

const fmtDay = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })

export function FixtureRow({ f }: { f: FixtureListItem }) {
  const done = f.homeGoals !== null && f.awayGoals !== null
  return (
    <Link href={`/matches/${f.id}`} className="surface surface-hover flex items-center gap-3 p-4">
      <span className="w-12 shrink-0 text-xs text-chalk-500">{done ? 'FT' : fmtTime(f.kickoff)}</span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold leading-snug text-chalk-50">{f.home} <span className="font-normal text-chalk-500">v</span> {f.away}</span>
        <span className="block text-xs text-chalk-500">{COMPETITION_NAMES[f.competition] ?? f.competition}</span>
      </span>
      {done ? <span className="font-display text-xl text-chalk-50">{f.homeGoals}-{f.awayGoals}</span> : <span className="text-sm text-grass-400">Primer →</span>}
    </Link>
  )
}

export default function MatchList({ items }: { items: FixtureListItem[] }) {
  const { state, ready } = useUserState()
  const [mine, setMine] = useState(false)
  const [now] = useState(() => Date.now())
  const followed = useMemo(() => new Set(state.follows.clubs), [state.follows.clubs])
  const shown = items.filter((f) => !mine || (f.homeClub && followed.has(f.homeClub)) || (f.awayClub && followed.has(f.awayClub)))
  const upcoming = shown.filter((f) => f.homeGoals === null && new Date(f.kickoff).getTime() > now - 3 * 3_600_000)
  const results = shown.filter((f) => f.homeGoals !== null).sort((a, b) => b.kickoff.localeCompare(a.kickoff))
  const byDay = upcoming.reduce<Record<string, FixtureListItem[]>>((m, f) => { (m[fmtDay(f.kickoff)] ??= []).push(f); return m }, {})
  // Times are shown in the visitor's own time zone, so render only on the client to avoid a server/client mismatch.
  if (!ready) return <div className="h-64" aria-busy="true" />
  if (items.length === 0) return <EmptyMatches />
  return (
    <div>
      {state.follows.clubs.length > 0 && (
        <button onClick={() => setMine(!mine)} aria-pressed={mine} className={`btn ${mine ? 'btn-primary' : 'btn-ghost'} mb-6`}>My clubs only</button>
      )}
      <h2 className="eyebrow">Coming up</h2>
      {Object.keys(byDay).length === 0 && <p className="mt-3 text-chalk-400">{mine ? 'None of your clubs play soon.' : 'No upcoming fixtures stored yet.'}</p>}
      {Object.entries(byDay).map(([day, fs]) => (
        <section key={day} className="mt-5" aria-label={day}><h3 className="mb-2 text-sm font-semibold text-chalk-200">{day}</h3><ul className="space-y-2">{fs.map((f) => <li key={f.id}><FixtureRow f={f} /></li>)}</ul></section>
      ))}
      <h2 className="eyebrow mt-12">Just finished: what decided it</h2>
      <ul className="mt-3 space-y-2">{results.slice(0, 12).map((f) => <li key={f.id}><FixtureRow f={f} /></li>)}{results.length === 0 && <li className="text-chalk-400">No recent results.</li>}</ul>
    </div>
  )
}


function EmptyMatches() {
  return (
    <div>
      <div className="surface relative overflow-hidden p-7 sm:p-10">
        <div aria-hidden className="absolute -right-20 -top-20 size-64 rounded-full bg-grass-400/10 blur-3xl" />
        <p className="eyebrow">Between matchdays</p>
        <h2 className="mt-4 text-3xl text-chalk-50 sm:text-4xl">No fixtures loaded yet</h2>
        <p className="mt-3 max-w-xl text-chalk-400">When fixtures arrive, every match gets two things here. Until then, the best ways in are below.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-grass-400">Before kick-off</p>
            <p className="mt-2 text-chalk-50">The primer</p>
            <p className="mt-1 text-sm text-chalk-400">Why the match matters, the table context, the shapes each side plays, and what to look for.</p>
          </div>
          <div className="rounded-xl border border-white/10 bg-white/[0.03] p-5">
            <p className="text-xs uppercase tracking-[0.18em] text-grass-400">After the whistle</p>
            <p className="mt-2 text-chalk-50">What decided it</p>
            <p className="mt-1 text-sm text-chalk-400">A plain-language note on the moments and numbers that shaped the result.</p>
          </div>
        </div>
      </div>
      <h2 className="eyebrow mt-12">Meanwhile</h2>
      <ul className="mt-4 grid gap-4 sm:grid-cols-3">
        {[
          { href: '/classics', title: 'Classic matches', sub: 'Shot maps and passing networks from finals' },
          { href: '/clubs/all', title: 'Browse clubs', sub: 'Every club by country and league' },
          { href: '/learn', title: 'Learn the game', sub: 'Start the path from zero' },
        ].map((l) => (
          <li key={l.href}><Link href={l.href} className="surface surface-hover block h-full p-5"><span className="text-lg text-chalk-50">{l.title}</span><span className="mt-1 block text-sm text-chalk-400">{l.sub}</span></Link></li>
        ))}
      </ul>
    </div>
  )
}
