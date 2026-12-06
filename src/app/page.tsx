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
      <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-16 pt-10 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:pt-16">
        <div>
          <p className="eyebrow">Football, explained</p>
          <h1 className="mt-5 text-5xl font-extrabold leading-[0.98] text-chalk-50 sm:text-6xl lg:text-7xl">
            Learn the game.
            <span className="mt-1 block w-fit -rotate-1 bg-flood-400 px-3 pb-1 text-chalk-50">Love it more.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-chalk-300">
            New to football? Answer six quick questions and get a path from &ldquo;what is offside?&rdquo; to reading a title race.
            Already a fan? Match primers, daily puzzles and the tactics behind the goals.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/start" className="btn btn-primary">Start in 60 seconds <ArrowRight size={16} aria-hidden /></Link>
            <Link href="/learn" className="btn btn-ghost">Browse the path</Link>
          </div>
          <p className="mt-6 text-sm font-medium text-chalk-400">{TAGLINE}</p>
        </div>
        <div className="relative">
          <span className="absolute -top-4 left-4 z-10 -rotate-3 rounded border-2 border-chalk-50 bg-gold-300 px-2.5 py-1 text-xs font-extrabold uppercase tracking-wider text-chalk-50">Tactic of the day</span>
          <TacticDiagram id="high-press" />
        </div>
      </section>

      {/* Numbers band */}
      <section aria-label="Pitchside in numbers" className="on-dark border-y-2 border-chalk-50 bg-ink-950 py-9">
        <ul className="mx-auto grid max-w-6xl grid-cols-2 gap-6 px-4 sm:px-6 md:grid-cols-4">
          {[[fmt(clubCount), 'clubs across 50+ countries'], ['98,000', 'players, active and retired'], [fmt(lessons.length), 'lessons in four levels'], [fmt(glossary.length), 'glossary terms']].map(([n, l]) => (
            <li key={l}>
              <p className="font-display text-4xl font-extrabold text-flood-400 sm:text-5xl">{n}</p>
              <p className="mt-1 text-sm text-chalk-300">{l}</p>
            </li>
          ))}
        </ul>
      </section>

      {/* What you get */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6" aria-label="What you get">
        <div className="grid gap-6 md:grid-cols-3">
          {[
            { icon: BookOpen, n: '01', title: 'A path, not a pile', body: `${lessonsByTrack('newcomer').length + lessonsByTrack('fan').length} lessons in Season 1 take you from zero to following any match. Quizzes, streaks, and a place to pick up where you left off.`, href: '/learn', tone: 'bg-flood-400' },
            { icon: CalendarDays, n: '02', title: 'Match companion', body: 'Before kick-off: why this game matters, who to watch, what to look for. After: what actually decided it. No live-score noise.', href: '/matches', tone: 'bg-grass-300' },
            { icon: Gamepad2, n: '03', title: 'A reason to come back', body: 'A daily football puzzle, score predictions with friends, and a Football IQ that grows as you learn.', href: '/play', tone: 'bg-gold-400' },
          ].map((c) => (
            <Link key={c.title} href={c.href} className="surface surface-hover flex flex-col overflow-hidden">
              <div className={`flex items-center justify-between border-b-2 border-chalk-50 px-6 py-4 ${c.tone}`}>
                <c.icon className="text-chalk-50" size={26} aria-hidden />
                <span className="font-display text-2xl font-extrabold text-chalk-50">{c.n}</span>
              </div>
              <div className="p-6">
                <h2 className="text-2xl font-extrabold text-chalk-50">{c.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-chalk-400">{c.body}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Browse the game */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6" aria-labelledby="browse">
        <p className="eyebrow">Browse the game</p>
        <h2 id="browse" className="mt-4 text-4xl font-extrabold text-chalk-50 sm:text-5xl">Every club. Every era. Every position.</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Shield, title: 'Clubs', sub: `${fmt(clubCount)} clubs by country and league`, href: '/clubs/all' },
            { icon: Users, title: 'Players', sub: 'Active and retired, with their story', href: '/players/browse' },
            { icon: Trophy, title: 'Classic matches', sub: 'Shot maps and passing networks', href: '/classics' },
            { icon: BookA, title: 'Glossary', sub: `${glossary.length} terms in plain English`, href: '/glossary' },
          ].map((t) => (
            <Link key={t.title} href={t.href} className="surface surface-hover group p-6">
              <t.icon size={30} className="text-flood-500" aria-hidden />
              <h3 className="mt-6 text-2xl font-extrabold text-chalk-50">{t.title} <ArrowRight className="inline transition-transform group-hover:translate-x-1" size={18} aria-hidden /></h3>
              <p className="mt-1 text-sm text-chalk-400">{t.sub}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Levels */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6" aria-labelledby="levels">
        <p className="eyebrow">Four levels</p>
        <h2 id="levels" className="mt-4 text-4xl font-extrabold text-chalk-50 sm:text-5xl">Season 1 is the beginning, not the end</h2>
        <ol className="mt-10 grid gap-6 md:grid-cols-4">
          {TRACKS.map((t, i) => (
            <li key={t} className="surface relative p-5 pt-8">
              <span className="absolute -top-5 left-4 grid size-10 place-items-center rounded-full border-2 border-chalk-50 bg-flood-400 font-display text-xl font-extrabold text-chalk-50">{i + 1}</span>
              <p className="text-xs font-bold uppercase tracking-wider text-chalk-500">Season {TRACK_META[t].season}</p>
              <p className="mt-1 text-xl font-extrabold text-chalk-50">{TRACK_META[t].label}</p>
              <p className="mt-2 text-sm text-chalk-400">{TRACK_META[t].tagline}</p>
              <p className="mt-3 text-xs font-bold text-grass-400">{lessonsByTrack(t).length} lessons</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Data honesty */}
      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="surface grid items-center gap-4 bg-gold-400/20 p-8 md:grid-cols-[1fr_auto]">
          <div>
            <h2 className="text-3xl font-extrabold text-chalk-50">Real data, labelled</h2>
            <p className="mt-2 max-w-2xl text-chalk-300">Every fact in Pitchside carries its source and the season it was true for. If we can&apos;t verify something, we leave it blank.</p>
          </div>
          <Link href="/about" className="btn btn-ghost">How we handle data <ArrowRight size={16} aria-hidden /></Link>
        </div>
      </section>
    </>
  )
}
