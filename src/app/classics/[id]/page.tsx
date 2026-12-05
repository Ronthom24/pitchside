import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ShotMap from '@/components/ShotMap'
import PassNetwork from '@/components/PassNetwork'
import StatsBombCredit from '@/components/StatsBombCredit'
import { classics, getClassic } from '@/lib/classics'
import { explainClassic } from '@/lib/classics/explain'

export const dynamicParams = false
export function generateStaticParams() { return classics.map((c) => ({ id: c.id })) }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const c = getClassic((await params).id)
  return c ? { title: c.title, description: `${c.title}: shot map, xG and passing networks explained.`, alternates: { canonical: `/classics/${c.id}` } } : {}
}

export default async function ClassicPage({ params }: { params: Promise<{ id: string }> }) {
  const c = getClassic((await params).id)
  if (!c) notFound()
  const [a, b] = c.teams, ex = explainClassic(c)
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">{c.competition} {c.season} · {c.stage} · {c.date} · historic data</p>
      <h1 className="mt-2 font-display text-3xl font-semibold text-chalk-50 sm:text-4xl">{c.title}</h1>
      <p className="mt-2 text-chalk-400">{c.stadium ? `${c.stadium}. ` : ''}Final score {a.name} {a.score}-{b.score} {b.name}{c.shootout ? `, ${a.name} ${c.shootout.home}-${c.shootout.away} on penalties` : ''}.</p>

      <section className="surface mt-8 p-6" aria-labelledby="verdict"><h2 id="verdict" className="eyebrow">What the numbers say</h2>
        <p className="mt-2 text-xl text-chalk-50">{ex.headline}</p>
        <ul className="mt-4 space-y-2 text-chalk-300">{ex.points.map((p) => <li key={p}>{p}</li>)}</ul>
        <p className="mt-4 text-sm text-chalk-500">New to xG? Read the <Link href="/glossary#xg" className="text-grass-400 underline underline-offset-2">glossary entry</Link> or the <Link href="/learn/stats-for-beginners" className="text-grass-400 underline underline-offset-2">lesson</Link>.</p></section>

      <section className="mt-10" aria-labelledby="shots"><h2 id="shots" className="font-display text-2xl font-semibold text-chalk-50">Shot map</h2>
        <p className="mb-4 mt-1 text-sm text-chalk-400">Where every shot came from. Hover or focus a circle for the player, minute and xG.</p><ShotMap c={c} /></section>

      <section className="mt-10" aria-labelledby="net"><h2 id="net" className="font-display text-2xl font-semibold text-chalk-50">Passing networks</h2>
        <p className="mb-4 mt-1 text-sm text-chalk-400">Each circle is a starter at his average passing position; thicker lines mean more passes between two players. It shows the team&apos;s shape in possession and who it ran through.</p>
        <div className="grid gap-8 lg:grid-cols-2"><PassNetwork team={a} /><PassNetwork team={b} /></div></section>
      <StatsBombCredit />
    </article>
  )
}
