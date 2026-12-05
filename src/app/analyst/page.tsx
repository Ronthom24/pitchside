import type { Metadata } from 'next'
import Link from 'next/link'
import { lessonsByTrack, glossary } from '@/lib/content'
import { classics } from '@/lib/classics'

export const metadata: Metadata = { title: 'The analyst track', description: 'xG, pressing metrics, build-up, scouting, club finance and competition formats for people who want the numbers.' }

export default function Analyst() {
  const lessons = lessonsByTrack('analyst')
  const terms = glossary.filter((g) => ['analysis', 'finance'].includes(g.category))
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Season 3</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">The analyst track</h1>
      <p className="mt-3 max-w-2xl text-chalk-400">For when the scoreline is not enough. Each lesson says what a number measures, and just as importantly what it does not.</p>
      <ol className="mt-8 grid gap-3 sm:grid-cols-2">{lessons.map((l, i) => (
        <li key={l.id}><Link href={`/learn/${l.id}`} className="surface surface-hover block h-full p-5"><p className="text-xs text-chalk-500">Lesson {i + 1}</p><p className="font-semibold text-chalk-50">{l.title}</p><p className="mt-1 text-sm text-chalk-400">{l.summary}</p></Link></li>))}</ol>
      <h2 className="mt-14 font-display text-2xl font-semibold text-chalk-50">See it in real matches</h2>
      <ul className="mt-4 grid gap-3 sm:grid-cols-3">{classics.map((c) => <li key={c.id}><Link href={`/classics/${c.id}`} className="surface surface-hover block h-full p-4"><p className="text-xs text-chalk-500">{c.competition} {c.season}</p><p className="font-semibold text-chalk-50">{c.title}</p></Link></li>)}</ul>
      <h2 className="mt-14 font-display text-2xl font-semibold text-chalk-50">Analyst vocabulary</h2>
      <div className="mt-4 flex flex-wrap gap-2">{terms.map((t) => <Link key={t.id} href={`/glossary#${t.id}`} className="chip hover:border-grass-500/50">{t.term}</Link>)}</div>
    </div>
  )
}
