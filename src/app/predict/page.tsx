import type { Metadata } from 'next'
import Link from 'next/link'
import PredictClient from '@/components/PredictClient'
import { getFixtures, toListItem } from '@/lib/football/data'

export const revalidate = 300
export const metadata: Metadata = { title: 'Predict the match', robots: { index: false } }

export default async function Predict() {
  const { fixtures, meta } = await getFixtures()
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Predict</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Call the score</h1>
      <p className="mt-2"><Link href="/predict/leagues" className="text-grass-400 underline underline-offset-2">Friend leagues →</Link></p>
      <div className="mt-6"><PredictClient fixtures={fixtures.filter((f) => f.status !== 'FINISHED').map(toListItem)} fake={meta.fake} /></div>
    </div>
  )
}
