import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import StandingsTable from '@/components/StandingsTable'
import { getStandings, getScorers } from '@/lib/football/data'
import { titleStory, relegationStory, RULES } from '@/lib/football/standings'
import { COMPETITION_NAMES } from '@/lib/football/provider'

export const revalidate = 900
export function generateStaticParams() { return [] }
export const dynamicParams = true
export async function generateMetadata({ params }: { params: Promise<{ competition: string }> }): Promise<Metadata> {
  const c = (await params).competition.toUpperCase()
  return COMPETITION_NAMES[c] ? { title: `${COMPETITION_NAMES[c]}: the table explained` } : {}
}

export default async function CompetitionContext({ params }: { params: Promise<{ competition: string }> }) {
  const code = (await params).competition.toUpperCase()
  if (!RULES[code]) notFound()
  const { snap, meta } = await getStandings(code)
  const scorers = await getScorers(code)
  const title = snap ? titleStory(snap.rows) : null, rel = snap ? relegationStory(snap.rows, code) : null
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {meta.fake && <p role="alert" className="mb-4 rounded-lg bg-gold-500/15 px-3 py-2 text-sm text-gold-400">TEST DATA: synthetic table.</p>}
      <p className="eyebrow">Context</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">{COMPETITION_NAMES[code]}: where things stand</h1>
      {!snap ? <p className="mt-6 text-chalk-400">No table has been stored for this competition yet.</p> : (
        <>
          {title?.text && <section className="surface mt-8 p-6"><h2 className="eyebrow">The title</h2><p className="mt-2 text-lg text-chalk-50">{title.text}</p></section>}
          {rel?.text && <section className="surface mt-4 p-6"><h2 className="eyebrow">The bottom</h2><p className="mt-2 text-lg text-chalk-50">{rel.text}</p></section>}
          <div className="mt-8"><StandingsTable rows={snap.rows} code={code} /></div>
          {scorers && scorers.length > 0 && <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Top scorers</h2>
            <ol className="mt-3 space-y-1.5 text-sm">{scorers.slice(0, 8).map((s, i) => <li key={s.player} className="flex gap-3"><span className="w-5 text-chalk-500">{i + 1}</span><span className="flex-1 text-chalk-50">{s.player} <span className="text-chalk-500">{s.team}</span></span><span className="font-semibold text-chalk-50">{s.goals}</span></li>)}</ol></section>}
        </>
      )}
      <p className="mt-10 text-xs text-chalk-500">Source: {meta.source}{snap ? ` · fetched ${new Date(snap.fetchedAt).toUTCString()}` : ''}. Statements here are arithmetic on the table, not forecasts.</p>
    </div>
  )
}
