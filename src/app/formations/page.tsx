import type { Metadata } from 'next'
import FormationsExplorer from '@/components/FormationsExplorer'
export const metadata: Metadata = { title: 'Formations', description: 'Compare football formations: strengths, weaknesses, build-up and pressing.' }
export default async function Formations({ searchParams }: { searchParams: Promise<{ f?: string }> }) {
  const { f } = await searchParams
  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Formations</p>
      <h1 className="mb-6 mt-2 font-display text-4xl font-semibold text-chalk-50">Same eleven, different shapes</h1>
      <FormationsExplorer initial={f} />
    </div>
  )
}
