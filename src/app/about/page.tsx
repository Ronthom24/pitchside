import type { Metadata } from 'next'
export const metadata: Metadata = { title: 'How we handle data', description: 'Where Pitchside facts come from, how fresh they are, and what we refuse to do.' }

export default function About() {
  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6">
      <p className="eyebrow">About</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">How we handle data</h1>
      <div className="prose-ps mt-6 text-chalk-200">
        <p>Pitchside explains football. Explanations are only worth reading if the facts under them are true, so we hold ourselves to a few rules.</p>
        <h2>Every fact has a source and a date</h2>
        <p>Each club, player, lesson and historical event carries the source it was compiled from and the season it was true for (&ldquo;as of 2025-26&rdquo;). A build check fails if either is missing, and it fails again when volatile facts such as who manages a club get too old.</p>
        <h2>Blank beats wrong</h2>
        <p>If we can&apos;t verify a field, we leave it empty. You will sometimes see a club without a manager listed. That is deliberate.</p>
        <h2>What we use</h2>
        <ul>
          <li>Fixtures, results, tables and top scorers from the free tier of football-data.org, fetched on a schedule and stored with the time they were fetched.</li>
          <li>Reference facts from public records such as Wikipedia and Wikidata.</li>
          <li>Historic event data for classic matches from StatsBomb&apos;s open data, with credit and clearly labelled as historic.</li>
        </ul>
        <h2>What we don&apos;t do</h2>
        <ul>
          <li>We don&apos;t scrape other sites, and we don&apos;t show club crests or player photos. Badges are generated from kit patterns.</li>
          <li>The free data has no expected goals or shot maps for current matches, so we never show them for current matches.</li>
          <li>Predictions about results are never presented as facts. Primers explain the situation; they don&apos;t forecast it.</li>
        </ul>
        <p>Pitchside is independent and not affiliated with any club, league or federation.</p>
      </div>
    </article>
  )
}
