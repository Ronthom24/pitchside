import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ClubBadge from '@/components/ClubBadge'
import { competitions, getCompetition, getCountry, clubsInCompetition, history } from '@/lib/content'

export const dynamicParams = false
export function generateStaticParams() { return competitions.map((c) => ({ id: c.id })) }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const c = getCompetition((await params).id)
  return c ? { title: c.name, description: c.format_summary ?? undefined, alternates: { canonical: `/competitions/${c.id}` } } : {}
}

export default async function CompetitionPage({ params }: { params: Promise<{ id: string }> }) {
  const c = getCompetition((await params).id)
  if (!c) notFound()
  const members = clubsInCompetition(c.id)
  const events = history.filter((e) => e.related_competition_ids.includes(c.id)).sort((a, b) => a.year - b.year)
  return (
    <article className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">{getCountry(c.country_id)?.name ?? 'International'} · {c.category.replace(/_/g, ' ')}</p>
      <h1 className="mt-1 font-display text-4xl font-semibold text-chalk-50 sm:text-5xl">{c.name}</h1>
      {c.format_summary && <section className="surface mt-8 p-6"><h2 className="eyebrow">How it works</h2><p className="mt-2 text-lg text-chalk-50">{c.format_summary}</p></section>}
      {c.history_summary && <section className="mt-8"><h2 className="font-display text-2xl font-semibold text-chalk-50">History</h2><p className="mt-2 leading-relaxed text-chalk-300">{c.history_summary}</p></section>}
      {members.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Clubs on Pitchside</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">{members.map((m) => <li key={m.id}><Link href={`/clubs/${m.id}`} className="surface surface-hover flex items-center gap-3 p-3"><ClubBadge club={m} size={40} /><span className="font-semibold text-chalk-50">{m.name}</span></Link></li>)}</ul></section>}
      {events.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Moments</h2>
        <ol className="mt-3 border-l border-white/10 pl-5">{events.map((e) => <li key={e.id} className="relative pb-3"><span className="absolute -left-[1.62rem] top-2 size-2.5 rounded-full bg-grass-400" /><p className="text-sm text-grass-400">{e.year}</p><p className="font-semibold text-chalk-50">{e.title}</p><p className="text-sm text-chalk-400">{e.summary}</p></li>)}</ol></section>}
      <p className="mt-12 text-xs text-chalk-500">Source: {c.source} · as of {c.as_of}.</p>
    </article>
  )
}
