import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import ListingRow from '@/components/ListingRow'
import { clubs, clubDirectory, dataset, getCountry } from '@/lib/content'

const hasClubs = (id: string) => clubs.some((c) => c.country_id === id) || clubDirectory.some((c) => c.country_id === id)
export const dynamicParams = false
export function generateStaticParams() { return dataset.countries.filter((c) => hasClubs(c.id)).map((c) => ({ country: c.id })) }
export async function generateMetadata({ params }: { params: Promise<{ country: string }> }): Promise<Metadata> {
  const c = getCountry((await params).country)
  if (!c) return {}
  return { title: `Football clubs in ${c.name}`, description: `Clubs in ${c.name} grouped by league.`, alternates: { canonical: `/clubs/country/${c.id}` } }
}

export default async function CountryClubs({ params }: { params: Promise<{ country: string }> }) {
  const country = getCountry((await params).country)
  if (!country || !hasClubs(country.id)) notFound()
  const explained = clubs.filter((c) => c.country_id === country.id)
  const groups = new Map<string, typeof clubDirectory>()
  for (const c of clubDirectory.filter((c) => c.country_id === country.id)) {
    const k = c.league ?? 'League not on record'
    groups.set(k, [...(groups.get(k) ?? []), c])
  }
  const ordered = [...groups.entries()].sort((a, b) => b[1].length - a[1].length || a[0].localeCompare(b[0]))
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="eyebrow"><Link href="/clubs/all">All clubs</Link></p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50"><span aria-hidden className="mr-2">{country.flag_emoji}</span>{country.name}</h1>
      <p className="mt-3 text-chalk-400">{explained.length + clubDirectory.filter((c) => c.country_id === country.id).length} clubs. Listed from Wikidata, so the league is the one Wikidata records for the club.</p>
      {explained.length > 0 && (
        <section className="mt-8"><h2 className="font-display text-2xl font-semibold text-chalk-50">Explained in depth</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{explained.map((c) => <ListingRow key={c.id} c={{ id: c.id, name: c.name, city: c.city, founded_year: c.founded_year, league: null }} />)}</ul></section>
      )}
      {ordered.map(([league, rows]) => (
        <section key={league} className="mt-10"><h2 className="font-display text-xl font-semibold text-chalk-50">{league} <span className="text-sm font-normal text-chalk-500">({rows.length})</span></h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{rows.map((c) => <ListingRow key={c.id} c={c} />)}</ul></section>
      ))}
    </div>
  )
}
