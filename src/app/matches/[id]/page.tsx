import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import LineupDiagram from '@/components/LineupDiagram'
import GlossaryText from '@/components/GlossaryText'
import { getFixture, getStandings, getScorers } from '@/lib/football/data'
import { buildPrimer } from '@/lib/football/primer'
import { buildRecap } from '@/lib/football/postmatch'
import { COMPETITION_NAMES } from '@/lib/football/provider'
import { clubIdForTeam } from '@/lib/football/teams'
import { getClub } from '@/lib/content'
import { isFinished } from '@/lib/football/types'

export const revalidate = 600
export const dynamicParams = true
export function generateStaticParams() { return [] }

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { fixture } = await getFixture(Number((await params).id))
  return fixture ? { title: `${fixture.home.name} v ${fixture.away.name}`, description: 'Match primer: why it matters, who to watch and what to look for.' } : {}
}

export default async function MatchPage({ params }: { params: Promise<{ id: string }> }) {
  const id = Number((await params).id)
  if (!Number.isInteger(id)) notFound()
  const { fixture: f, meta } = await getFixture(id)
  if (!f) notFound()
  const [{ snap }, scorers] = await Promise.all([getStandings(f.competition), getScorers(f.competition)])
  const primer = buildPrimer(f, snap?.rows ?? null, scorers)
  const recap = buildRecap(f, snap?.rows ?? null, snap?.fetchedAt ?? null)
  const finished = isFinished(f)
  const hClub = getClub(clubIdForTeam(f.home.name) ?? ''), aClub = getClub(clubIdForTeam(f.away.name) ?? '')
  const sides = [
    { team: f.home.name, lineup: f.lineups?.home, club: hClub }, { team: f.away.name, lineup: f.lineups?.away, club: aClub },
  ]
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {meta.fake && <p role="alert" className="mb-4 rounded-lg bg-gold-500/15 px-3 py-2 text-sm text-gold-400">TEST DATA: synthetic match for development.</p>}
      <p className="eyebrow">{COMPETITION_NAMES[f.competition] ?? f.competition}{f.matchday ? ` · Matchday ${f.matchday}` : ''}</p>
      <h1 className="mt-2 font-display text-3xl font-semibold leading-tight text-chalk-50 sm:text-4xl">{recap && finished ? recap.headline : primer.headline}</h1>
      <p className="mt-2 text-chalk-400">{finished ? `Full time, ${new Date(f.kickoff).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}` : `Kick-off ${new Date(f.kickoff).toLocaleString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}`}</p>

      {recap && (
        <section className="surface mt-8 p-6" aria-labelledby="decided"><h2 id="decided" className="eyebrow">What decided it</h2>
          <ul className="mt-3 space-y-2 text-chalk-50">{recap.decided.map((t) => <li key={t}><GlossaryText text={t} /></li>)}</ul>
          {recap.table.length > 0 && <ul className="mt-3 space-y-1 text-sm text-chalk-300">{recap.table.map((t) => <li key={t}>{t}</li>)}</ul>}
          {recap.gaps.map((g) => <p key={g} className="mt-3 text-xs text-chalk-500">{g}</p>)}
        </section>
      )}

      <section className="mt-8" aria-labelledby="why"><h2 id="why" className="font-display text-2xl font-semibold text-chalk-50">{finished ? 'What was at stake' : 'Why it matters'}</h2>
        {primer.why.length ? <ul className="mt-3 space-y-3 text-chalk-200">{primer.why.map((t) => <li key={t}><GlossaryText text={t} /></li>)}</ul> : <p className="mt-3 text-chalk-400">We have no standings for this match yet, so we won&apos;t guess at what&apos;s at stake.</p>}
      </section>

      {primer.watch.length > 0 && (
        <section className="mt-10" aria-labelledby="watch"><h2 id="watch" className="font-display text-2xl font-semibold text-chalk-50">Players to watch</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">{primer.watch.map((w) => (
            <li key={w.name} className="surface p-4"><p className="font-semibold text-chalk-50">{w.href ? <Link href={w.href} className="hover:text-grass-400">{w.name}</Link> : w.name}</p><p className="text-xs text-chalk-500">{w.team}</p><p className="mt-1 text-sm text-chalk-400">{w.reason}</p></li>))}</ul></section>
      )}

      {primer.lookFor.length > 0 && (
        <section className="mt-10" aria-labelledby="look"><h2 id="look" className="font-display text-2xl font-semibold text-chalk-50">What to look for</h2>
          <ul className="mt-3 space-y-3 text-chalk-200">{primer.lookFor.map((l) => (
            <li key={l.text}><GlossaryText text={l.text} />{l.lessonId && <> <Link href={`/learn/${l.lessonId}`} className="whitespace-nowrap text-sm text-grass-400">Lesson →</Link></>}</li>))}</ul></section>
      )}

      {sides.some((s) => s.lineup?.formation || s.club?.typical_formation) && (
        <section className="mt-10" aria-labelledby="shape"><h2 id="shape" className="font-display text-2xl font-semibold text-chalk-50">The shapes</h2>
          <div className="mt-4 grid gap-8 md:grid-cols-2">{sides.map((s) => {
            const formation = s.lineup?.formation ?? s.club?.typical_formation ?? null
            return formation ? <LineupDiagram key={s.team} team={s.team} formation={formation} players={s.lineup?.players} typical={!s.lineup?.formation} /> : null })}</div></section>
      )}

      {primer.facts.length > 0 && <details className="mt-10 text-sm text-chalk-400"><summary className="cursor-pointer text-chalk-200">The numbers behind this</summary><ul className="mt-2 space-y-1">{primer.facts.map((t) => <li key={t}>{t}</li>)}</ul></details>}
      {primer.gaps.length > 0 && <div className="mt-6 text-xs text-chalk-500">{primer.gaps.map((g) => <p key={g}>{g}</p>)}</div>}
      <p className="mt-10 text-xs text-chalk-500">Source: {meta.source}{snap ? ` · table fetched ${new Date(snap.fetchedAt).toUTCString()}` : ''}. Pitchside explains the situation; it does not predict results.</p>
    </article>
  )
}
