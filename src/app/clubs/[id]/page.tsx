import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ClubBadge from '@/components/ClubBadge'
import FollowButton from '@/components/FollowButton'
import { clubs, getClub, getListing, getCountry, getStadium, getManager, getCompetition, playersOfClub, rivalriesOfClub, honoursOfClub, timelineOfClub } from '@/lib/content'
import DirPlayerCard from '@/components/DirPlayerCard'
import { playersOfClubWikidata } from '@/lib/players/db'
import { TAG_LABEL } from '@/lib/onboarding'
import { SITE_URL } from '@/lib/site'

// Curated clubs are prebuilt; directory clubs (Wikidata) render on first request and are then cached.
export const dynamicParams = true
export function generateStaticParams() { return clubs.map((c) => ({ id: c.id })) }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = (await params).id
  const l = getListing(id)
  if (l) return { title: l.name, description: `${l.name}${l.city ? `, ${l.city}` : ''}: club facts from Wikidata.`, alternates: { canonical: `/clubs/${l.id}` } }
  const c = getClub(id)
  if (!c) return {}
  return { title: c.name, description: c.playing_style_summary ?? `${c.name}: history, style and identity.`, alternates: { canonical: `/clubs/${c.id}` } }
}

export default async function ClubPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id
  const l = getListing(id)
  if (l) {
    const country = getCountry(l.country_id)
    const squad = await playersOfClubWikidata(l.wikidata)
    const facts: [string, string | null][] = [['Country', country?.name ?? null], ['City', l.city], ['Founded', l.founded_year ? String(l.founded_year) : null], ['League', l.league], ['Stadium', l.stadium]]
    const ld = { '@context': 'https://schema.org', '@type': 'SportsTeam', name: l.name, sport: 'Football', url: `${SITE_URL}/clubs/${l.id}`, sameAs: `https://www.wikidata.org/wiki/${l.wikidata}`, ...(l.founded_year ? { foundingDate: String(l.founded_year) } : {}), ...(l.city ? { location: l.city } : {}) }
    return (
      <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
        <p className="eyebrow"><Link href={`/clubs/country/${l.country_id}`}>{country?.name ?? 'Clubs'}</Link></p>
        <h1 className="mt-1 font-display text-4xl font-semibold text-chalk-50 sm:text-5xl">{l.name}</h1>
        <dl className="mt-8 grid gap-3 sm:grid-cols-2">
          {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="surface p-4"><dt className="text-xs uppercase tracking-wide text-chalk-500">{k}</dt><dd className="mt-1 text-chalk-50">{v}</dd></div>)}
        </dl>
        {squad.length > 0 && (
          <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Players on record</h2>
            <p className="mt-1 text-sm text-chalk-400">Players whose latest open club statement on Wikidata is this club. Wikidata can lag behind transfers.</p>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">{squad.map((p) => <DirPlayerCard key={p.slug} p={p} />)}</ul></section>
        )}
        <p className="mt-8 text-sm text-chalk-400">This club has not been written up yet, so we show only what Wikidata records. Anything missing above is missing there. Full write-ups, such as <Link href="/clubs" className="text-grass-400 underline underline-offset-2">these clubs</Link>, add style, history and culture.</p>
        <p className="mt-3 text-xs text-chalk-500">Data: <a href={`https://www.wikidata.org/wiki/${l.wikidata}`} className="underline underline-offset-2" rel="noopener">Wikidata {l.wikidata}</a> (CC0), as of {l.as_of}.</p>
      </article>
    )
  }
  const c = getClub(id)
  if (!c) notFound()
  const stadium = getStadium(c.stadium_id), manager = getManager(c.current_manager_id), comp = getCompetition(c.current_competition_id ?? '')
  const squad = playersOfClub(c.id), rivals = rivalriesOfClub(c.id), honours = honoursOfClub(c.id), timeline = timelineOfClub(c.id)
  const ld = { '@context': 'https://schema.org', '@type': 'SportsTeam', name: c.name, sport: 'Football', foundingDate: String(c.founded_year), url: `${SITE_URL}/clubs/${c.id}`, location: c.city }
  const facts: [string, string | null][] = [
    ['Founded', String(c.founded_year)], ['City', `${c.city}, ${getCountry(c.country_id)?.name ?? ''}`], ['Stadium', stadium ? `${stadium.name}${stadium.capacity ? ` (${stadium.capacity.toLocaleString('en-GB')})` : ''}` : null],
    ['Competition', comp?.name ?? null], ['Manager', manager?.name ?? null], ['Usual shape', c.typical_formation],
  ]
  return (
    <article className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <div className="flex flex-wrap items-center gap-6">
        <ClubBadge club={c} size={96} />
        <div className="min-w-[12rem] flex-1">
          <p className="eyebrow">{comp?.name ?? 'Club'}</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-chalk-50 sm:text-5xl">{c.name}</h1>
          {c.nickname && <p className="mt-1 text-chalk-400">&ldquo;{c.nickname}&rdquo;</p>}
        </div>
        <FollowButton kind="clubs" id={c.id} name={c.name} />
      </div>

      {c.playing_style_summary && (
        <section className="surface mt-8 p-6" aria-labelledby="style-h">
          <h2 id="style-h" className="eyebrow">How they play</h2>
          <p className="mt-2 text-lg text-chalk-50">{c.playing_style_summary}</p>
          {c.typical_formation && <p className="mt-2 text-sm text-chalk-400">Usual shape: <Link href={`/formations?f=${c.typical_formation}`} className="text-grass-400 underline underline-offset-2">{c.typical_formation}</Link></p>}
        </section>
      )}

      <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {facts.filter(([, v]) => v).map(([k, v]) => <div key={k} className="surface p-4"><dt className="text-xs uppercase tracking-wider text-chalk-500">{k}</dt><dd className="mt-1 font-semibold text-chalk-50">{v}</dd></div>)}
      </dl>
      <div className="mt-4 flex flex-wrap gap-2">{c.identity_tags.map((t) => <span key={t} className="chip">{TAG_LABEL[t] ?? t.replace(/-/g, ' ')}</span>)}</div>

      {(c.history_summary || c.culture_summary) && (
        <section className="mt-10 grid gap-6 md:grid-cols-2">
          {c.history_summary && <div><h2 className="font-display text-2xl font-semibold text-chalk-50">History</h2><p className="mt-2 leading-relaxed text-chalk-300">{c.history_summary}</p></div>}
          {c.culture_summary && <div><h2 className="font-display text-2xl font-semibold text-chalk-50">Culture</h2><p className="mt-2 leading-relaxed text-chalk-300">{c.culture_summary}</p></div>}
        </section>
      )}

      {honours.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Honours</h2>
          <ul className="mt-3 grid gap-2 sm:grid-cols-2">{honours.map((h) => <li key={h.competition_name} className="surface flex items-baseline justify-between gap-3 p-3"><span className="text-chalk-200">{h.competition_name}</span><span className="font-display text-2xl text-gold-400">{h.count}</span></li>)}</ul>
          <p className="mt-2 text-xs text-chalk-500">As of {honours[0].as_of}.</p></section>
      )}
      {rivals.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Rivalries</h2>
          <ul className="mt-3 space-y-3">{rivals.map((r) => { const other = getClub(r.club_a_id === c.id ? r.club_b_id : r.club_a_id)
            return <li key={r.name} className="surface p-4"><p className="font-semibold text-chalk-50">{r.name}{other && <> · vs <Link href={`/clubs/${other.id}`} className="text-grass-400 underline underline-offset-2">{other.name}</Link></>}</p><p className="mt-1 text-sm text-chalk-400">{r.summary}</p></li> })}</ul></section>
      )}
      {timeline.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Key moments</h2>
          <ol className="mt-3 border-l border-white/10 pl-5">{timeline.map((t) => <li key={t.year + t.title} className="relative pb-4"><span className="absolute -left-[1.62rem] top-1.5 size-2.5 rounded-full bg-grass-400" /><p className="text-sm text-grass-400">{t.year}</p><p className="font-semibold text-chalk-50">{t.title}</p><p className="text-sm text-chalk-400">{t.description}</p></li>)}</ol></section>
      )}
      {squad.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Players to know</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">{squad.map((p) => <li key={p.id}><Link href={`/players/${p.id}`} className="surface surface-hover block p-4"><span className="font-semibold text-chalk-50">{p.name}</span> <span className="text-sm text-chalk-400">· {p.position}</span></Link></li>)}</ul></section>
      )}
      <p className="mt-12 text-xs text-chalk-500">Source: {c.source} · as of {c.as_of}. Badges are generated from kit colours, not official crests.</p>
    </article>
  )
}
