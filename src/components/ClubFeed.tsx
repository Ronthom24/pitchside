'use client'

import { useEffect, useState } from 'react'
import { useUserState } from '@/lib/state/store'
import { FixtureRow } from '@/components/MatchList'
import type { FixtureListItem } from '@/lib/football/data'

/** "What's coming and what it means" for the clubs you follow. Reads the cached public fixtures endpoint. */
export default function ClubFeed() {
  const { state, ready } = useUserState()
  const [items, setItems] = useState<FixtureListItem[] | null>(null)
  const [fake, setFake] = useState(false)
  useEffect(() => {
    fetch('/api/fixtures').then((r) => r.json()).then((d) => { setItems(d.items); setFake(!!d.meta?.fake) }).catch(() => setItems([]))
  }, [])
  if (!ready || state.follows.clubs.length === 0) return null
  const mine = (items ?? []).filter((f) => (f.homeClub && state.follows.clubs.includes(f.homeClub)) || (f.awayClub && state.follows.clubs.includes(f.awayClub)))
  const next = mine.filter((f) => f.homeGoals === null).slice(0, 3), last = mine.filter((f) => f.homeGoals !== null).slice(-2).reverse()
  return (
    <div className="mt-8" data-testid="club-feed-list">
      {fake && <p className="mb-3 rounded-lg bg-gold-500/15 px-3 py-2 text-sm text-gold-400">TEST DATA: these fixtures are synthetic.</p>}
      <h3 className="eyebrow">Next up for your clubs</h3>
      {items === null ? <p className="mt-2 text-sm text-chalk-500">Loading…</p> : next.length === 0 ? <p className="mt-2 text-sm text-chalk-400">No upcoming fixtures stored for your clubs. Pitchside covers the free football-data.org competitions, so clubs outside them (including the ISL) have no fixture feed yet.</p>
        : <ul className="mt-2 space-y-2">{next.map((f) => <li key={f.id}><FixtureRow f={f} /></li>)}</ul>}
      {last.length > 0 && <><h3 className="eyebrow mt-6">Latest results, explained</h3><ul className="mt-2 space-y-2">{last.map((f) => <li key={f.id}><FixtureRow f={f} /></li>)}</ul></>}
    </div>
  )
}
