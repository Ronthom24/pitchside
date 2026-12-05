import type { Metadata } from 'next'
import Link from 'next/link'
export const metadata: Metadata = { title: 'Explore', description: 'Clubs, players, tactics, glossary, history and classic matches.' }

const GROUPS = [
  { title: 'Understand the game', items: [
    ['/glossary', 'Glossary', 'Every term, in plain words.'], ['/tactics', 'Tactics', 'Animated diagrams that end in a goal.'],
    ['/positions', 'Positions', 'What each player is actually for.'], ['/formations', 'Formations', 'Compare shapes side by side.'] ] },
  { title: 'The football world', items: [
    ['/clubs', 'Clubs', 'From the Premier League to the Indian Super League.'], ['/players', 'Players', 'Careers and playing styles.'],
    ['/competitions', 'Competitions', 'How each tournament works.'], ['/history', 'History', 'A timeline of the game.'], ['/today', 'On this day', 'What happened on today’s date.'] ] },
  { title: 'Go deeper', items: [
    ['/classics', 'Classic matches explained', 'Shot maps and pass networks from historic games.'], ['/analyst', 'Analyst track', 'xG, pressing, build-up, scouting and club finance.'],
    ['/context', 'Title races and relegation', 'The table, in plain language.'] ] },
]

export default function Explore() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <h1 className="font-display text-4xl font-semibold text-chalk-50">Explore</h1>
      {GROUPS.map((g) => (
        <section key={g.title} className="mt-10" aria-labelledby={g.title}>
          <h2 id={g.title} className="eyebrow">{g.title}</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {g.items.map(([href, t, d]) => (
              <li key={href}><Link href={href} className="surface surface-hover block h-full p-5"><p className="font-semibold text-chalk-50">{t}</p><p className="mt-1 text-sm text-chalk-400">{d}</p></Link></li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}
