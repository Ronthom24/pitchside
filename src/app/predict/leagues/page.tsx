import type { Metadata } from 'next'
import LeaguesClient from '@/components/LeaguesClient'
export const metadata: Metadata = { title: 'Friend leagues', robots: { index: false } }
export default function Leagues() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Predict</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Friend leagues</h1>
      <p className="mt-2 mb-8 text-chalk-400">Private leagues of people you invite with a 6-character code. Only members see the table.</p>
      <LeaguesClient />
    </div>
  )
}
