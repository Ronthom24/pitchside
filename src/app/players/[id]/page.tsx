import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import FollowButton from '@/components/FollowButton'
import DirPlayerView from '@/components/DirPlayerView'
import { getDirPlayer } from '@/lib/players/db'
import { players, getPlayer, getClub, getCountry } from '@/lib/content'

// Curated players are prebuilt; directory players (Supabase) render on first request and are then cached.
export const dynamicParams = true
export const revalidate = 86400
export function generateStaticParams() { return players.map((p) => ({ id: p.id })) }
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const id = (await params).id
  const p = getPlayer(id)
  if (!p) { const d = await getDirPlayer(id); return d ? { title: d.name, description: `${d.name}: career history and status.`, alternates: { canonical: `/players/${d.slug}` } } : {} }
  return p ? { title: p.name, description: p.playing_style ?? `${p.name}: career and style.`, alternates: { canonical: `/players/${p.id}` } } : {}
}

export default async function PlayerPage({ params }: { params: Promise<{ id: string }> }) {
  const id = (await params).id
  const p = getPlayer(id)
  if (!p) { const d = await getDirPlayer(id); if (!d) notFound(); return <DirPlayerView p={d} /> }
  const club = getClub(p.current_club_id ?? '')
  const born = p.birth_date ? new Date(p.birth_date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : null
  return (
    <article className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex flex-wrap items-start gap-4">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">{p.position} · {getCountry(p.nationality_id)?.name}</p>
          <h1 className="mt-1 font-display text-4xl font-semibold text-chalk-50 sm:text-5xl">{p.name}</h1>
          <p className="mt-2 text-chalk-400">{p.is_retired ? 'Retired' : club ? <>Plays for <Link href={`/clubs/${club.id}`} className="text-grass-400 underline underline-offset-2">{club.name}</Link> <span className="text-chalk-500">(as of {p.as_of})</span></> : null}{born && <> · Born {born}</>}</p>
        </div>
        <FollowButton kind="players" id={p.id} name={p.name} />
      </div>
      {p.playing_style && <section className="surface mt-8 p-6"><h2 className="eyebrow">How they play</h2><p className="mt-2 text-lg text-chalk-50">{p.playing_style}</p></section>}
      {p.bio && <p className="mt-6 leading-relaxed text-chalk-300">{p.bio}</p>}
      {p.career.length > 0 && (
        <section className="mt-10"><h2 className="font-display text-2xl font-semibold text-chalk-50">Career</h2>
          <ol className="mt-3 border-l border-black/10 pl-5">{p.career.map((s, i) => { const c = getClub(s.club_id ?? '')
            return <li key={i} className="relative pb-3"><span className="absolute -left-[1.62rem] top-2 size-2.5 rounded-full bg-grass-400" /><p className="text-sm text-grass-400">{s.start_year}–{s.end_year ?? 'present'}</p><p className="font-semibold text-chalk-50">{c ? <Link href={`/clubs/${c.id}`} className="hover:text-grass-400">{s.club_name}</Link> : s.club_name}</p></li> })}</ol></section>
      )}
      <p className="mt-12 text-xs text-chalk-500">Source: {p.source} · as of {p.as_of}.</p>
    </article>
  )
}
