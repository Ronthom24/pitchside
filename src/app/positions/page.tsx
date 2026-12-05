import type { Metadata } from 'next'
import PositionsExplorer from '@/components/PositionsExplorer'
export const metadata: Metadata = { title: 'Positions', description: 'What every position on a football pitch does, with and without the ball.' }
export default function Positions() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Positions</p>
      <h1 className="mb-6 mt-2 font-display text-4xl font-semibold text-chalk-50">Tap a position to learn the role</h1>
      <PositionsExplorer />
    </div>
  )
}
