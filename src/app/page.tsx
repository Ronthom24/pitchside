import Link from 'next/link'
import { ArrowRight, BookOpen, CalendarDays, Gamepad2, Shield, Users, Trophy, BookA } from 'lucide-react'
import TacticDiagram from '@/components/TacticDiagram'
import HomeContinue from '@/components/HomeContinue'
import { TRACK_META, lessonsByTrack, clubs, clubDirectory, lessons, glossary } from '@/lib/content'
import { TRACKS } from '@/lib/content/schema'
import { TAGLINE } from '@/lib/site'

const fmt = (n: number) => n.toLocaleString('en-GB')

export default function Home() {
  const clubCount = clubDirectory.length + clubs.length
  return (
    <>
      <HomeContinue />

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-10 pt-16 text-center sm:px-6 lg:pt-28">
        <p className="eyebrow">Football, explained</p>
        <h1 className="mx-auto mt-8 max-w-4xl text-5xl leading-[1.02] text-chalk-50 sm:text-7xl lg:text-8xl">
          Learn the game.
          <span className="glow-text block">Love it more.</span>
        </h1>
        <p className="mx-auto mt-8 max-w-xl text-lg leading-relaxed text-chalk-400">
          Six questions. One path from &ldquo;what is offside?&rdquo; to reading a title race. Then every club, every player and every tactic, explained.
        </p>
        <div className="mt-10 flex flex-wrap justify-center gap-4">
          <Link href="/start" className="btn btn-primary">Start in 60 seconds <ArrowRight size={16} aria-hidden /></Link>
          <Link href="/learn" className="btn btn-ghost">Browse the path</Link>
        </div>
        <p className="mt-6 text-sm text-chalk-500">{TAGLINE}</p>
      </section>

      {/* Live diagram */}
      <section className="mx-auto max-w-4xl px-4 pb-6 sm:px-6" aria-label="A tactic, animated">
        <div className="relative">
          <div aria-hidden className="absolute inset-x-0 -inset-y-6 -z-10 rounded-[2rem] bg-grass-400/10 blur-3xl" />
          <TacticDiagram id="high-press" />
        </div>
      </section>

      {/* Numbers */}
      <section aria-label="Pitchside in numbers" className="mx-auto mt-20 max-w-6xl px-4 sm:px-6">
        <ul className="grid grid-cols-2 divide-white/10 border-y border-white/10 md:grid-cols-4 md:divide-x">
          {[[fmt(clubCount), 'clubs, 50+ countries'], ['98,000', 'players, active and retired'], [fmt(lessons.length), 'lessons, four levels'], [fmt(glossary.length), 'glossary terms']].map(([n, l]) => (
            <li key={l} className="px-4 py-9 text-center md:py-12">
              <p className="font-display text-4xl font-light tracking-tight text-chalk-50 sm:text-5xl">{n}</p>
              <p className="mt-2 text-xs uppercase tracking-[0.18em] text-chalk-500">{l}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* What you get */}
      <section className="mx-auto max-w-6xl px-4 pt-28 sm:px-6" aria-label="What you get">
        <div className="grid gap-5 md:grid-cols-3">
          {[
            { icon: BookOpen, n: '01', title: 'A path, not a pile', body: `${lessonsByTrack('newcomer').length + lessonsByTrack('fan').length} lessons take you from zero to following any match. Quizzes, streaks, pick up where you left off.`, href: '/learn' },
            { icon: CalendarDays, n: '02', title: 'Match companion', body: 'Before kick-off: why it matters, who to watch. After: what actually decided it. No live-score noise.', href: '/matches' },
            { icon: Gamepad2, n: '03', title: 'A reason to come back', body: 'A daily puzzle, predictions with friends, and a Football IQ that grows as you learn.', href: '/play' },
          ].map((c) => (
            <Link key={c.title} href={c.href} className="surface surface-hover group flex flex-col p-7">
              <div className="flex items-center justify-between">
                <c.icon className="text-grass-400" size={22} aria-hidden />
                <span className="font-display text-sm text-chalk-500">{c.n}</span>
              </div>
              <h2 className="mt-12 text-2xl text-chalk-50">{c.title}</h2>
              <p className="mt-3 text-sm leading-relaxed text-chalk-400">{c.body}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Browse the game */}
      <section className="mx-auto max-w-6xl px-4 pt-28 sm:px-6" aria-labelledby="browse">
        <p className="eyebrow">Browse the game</p>
        <h2 id="browse" className="mt-5 max-w-2xl text-4xl text-chalk-50 sm:text-5xl">Every club. Every era. Every position.</h2>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Shield, title: 'Clubs', sub: `${fmt(clubCount)} clubs by country and league`, href: '/clubs/all' },
            { icon: Users, title: 'Players', sub: 'Active and retired, with their story', href: '/players/browse' },
            { icon: Trophy, title: 'Classic matches', sub: 'Shot maps and passing networks', href: '/classics' },
            { icon: BookA, title: 'Glossary', sub: `${glossary.length} terms in plain English`, href: '/glossary' },
          ].map((t) => (
            <Link key={t.title} href={t.href} className="surface surface-hover group p-6">
              <t.icon size={22} className="text-chalk-300 transition-colors group-hover:text-grass-400" aria-hidden />
              <h3 className="mt-10 flex items-center justify-between text-xl text-chalk-50">{t.title} <ArrowRight className="text-chalk-500 transition-all group-hover:translate-x-1 group-hover:text-grass-400" size={18} aria-hidden /></h3>
              <p className="mt-1 text-sm text-chalk-400">{t.sub}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Levels */}
      <section className="mx-auto max-w-6xl px-4 pt-28 sm:px-6" aria-labelledby="levels">
        <p className="eyebrow">Four levels</p>
        <h2 id="levels" className="mt-5 max-w-2xl text-4xl text-chalk-50 sm:text-5xl">Season 1 is the beginning, not the end</h2>
        <ol className="mt-10 grid gap-px overflow-hidden rounded-[var(--radius-card)] border border-white/10 bg-white/10 md:grid-cols-4">
          {TRACKS.map((t, i) => (
            <li key={t} className="bg-ink-950 p-6">
              <p className="font-display text-5xl font-light text-grass-400">{i + 1}</p>
              <p className="mt-6 text-xs uppercase tracking-[0.18em] text-chalk-500">Season {TRACK_META[t].season}</p>
              <p className="mt-1 text-xl text-chalk-50">{TRACK_META[t].label}</p>
              <p className="mt-2 text-sm text-chalk-400">{TRACK_META[t].tagline}</p>
              <p className="mt-4 text-xs text-chalk-300">{lessonsByTrack(t).length} lessons</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Data honesty */}
      <section className="mx-auto max-w-6xl px-4 pt-28 sm:px-6">
        <div className="surface grid items-center gap-6 p-8 md:grid-cols-[1fr_auto] md:p-10">
          <div>
            <h2 className="text-3xl text-chalk-50">Real data, labelled</h2>
            <p className="mt-3 max-w-2xl text-chalk-400">Every fact carries its source and the season it was true for. If we can&apos;t verify something, we leave it blank.</p>
          </div>
          <Link href="/about" className="btn btn-ghost">How we handle data <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </section>
    </>
  )
}
