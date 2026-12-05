import type { Metadata } from 'next'
import DailyPuzzle from '@/components/DailyPuzzle'
export const metadata: Metadata = { title: 'Daily football puzzle', description: 'Guess the mystery player or club in six tries. A new one every day, shareable as emoji, no spoilers.' }
export default function Daily() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Daily</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">The daily puzzle</h1>
      <div className="mt-6"><DailyPuzzle /></div>
    </div>
  )
}
