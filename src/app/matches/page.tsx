import type { Metadata } from 'next'
import MatchList from '@/components/MatchList'
import { getFixtures, toListItem } from '@/lib/football/data'

export const revalidate = 600
export const metadata: Metadata = { title: 'Match companion', description: 'Before kick-off: why a match matters and what to watch for. After: what decided it. Not a live-score app.' }

export default async function Matches() {
  const { fixtures, meta } = await getFixtures()
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Match companion</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Understand the match, not just the score</h1>
      <p className="mt-3 text-chalk-400">Each fixture has a primer before kick-off and a &ldquo;what decided it&rdquo; note afterwards. No live scores: other apps do that better.</p>
      {meta.fake && <p role="alert" className="mt-4 rounded-lg bg-gold-500/15 px-3 py-2 text-sm text-gold-400">TEST DATA: synthetic fixtures for development. Not real matches.</p>}
      <div className="mt-8"><MatchList items={fixtures.map(toListItem)} /></div>
      <p className="mt-10 text-xs text-chalk-500">Source: {meta.source}{meta.fetchedAt ? ` · updated ${new Date(meta.fetchedAt).toUTCString()}` : ' · not connected yet'}. Covers the competitions on football-data.org&apos;s free tier; the Indian Super League and women&apos;s leagues are not available from it.</p>
    </div>
  )
}
