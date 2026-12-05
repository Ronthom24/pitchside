import Link from 'next/link'
import { ArrowRight, BookOpen, CalendarDays, Gamepad2 } from 'lucide-react'
import TacticDiagram from '@/components/TacticDiagram'
import HomeContinue from '@/components/HomeContinue'
import { TRACK_META, lessonsByTrack, clubs, players, glossary } from '@/lib/content'
import { TRACKS } from '@/lib/content/schema'
import { TAGLINE } from '@/lib/site'

export default function Home() {
  return (
    <>
      <HomeContinue />
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
        <div>
          <p className="eyebrow">Football, explained</p>
          <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.08] text-chalk-50 sm:text-5xl lg:text-6xl">
            Other apps tell you what happened. <span className="text-grass-400 underline underline-offset-2">We tell you why.</span>
          </h1>
          <p className="mt-5 max-w-xl text-lg text-chalk-400">
            New to football? Answer six quick questions and get a path that takes you from &ldquo;what is offside?&rdquo; to reading a title race.
            Already a fan? Match primers, daily puzzles and the tactics behind the goals.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/start" className="btn btn-primary">Start in 60 seconds <ArrowRight size={16} aria-hidden /></Link>
            <Link href="/learn" className="btn btn-ghost">Browse the path</Link>
          </div>
          <p className="mt-4 text-sm text-chalk-500">{TAGLINE}</p>
        </div>
        <div className="surface overflow-hidden p-3 sm:p-4">
          <TacticDiagram id="high-press" />
        </div>
      </section>

      <section className="mx-auto grid max-w-6xl gap-4 px-4 sm:px-6 md:grid-cols-3" aria-label="What you get">
        {[
          { icon: BookOpen, title: 'A path, not a pile', body: `${lessonsByTrack('newcomer').length + lessonsByTrack('fan').length} lessons in Season 1 take you from zero to following any match. Quizzes, streaks, and a place to pick up where you left off.`, href: '/learn' },
          { icon: CalendarDays, title: 'Match companion', body: 'Before kick-off: why this game matters, who to watch, what to look for. After: what actually decided it. No live-score noise.', href: '/matches' },
          { icon: Gamepad2, title: 'A reason to come back', body: 'A daily football puzzle, score predictions with friends, and a Football IQ that grows as you learn.', href: '/play' },
        ].map((c) => (
          <Link key={c.title} href={c.href} className="surface surface-hover p-6">
            <c.icon className="text-grass-400 underline underline-offset-2" size={24} aria-hidden />
            <h2 className="mt-4 font-display text-xl font-semibold text-chalk-50">{c.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-chalk-400">{c.body}</p>
          </Link>
        ))}
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6" aria-labelledby="levels">
        <p className="eyebrow">Four levels</p>
        <h2 id="levels" className="mt-2 font-display text-3xl font-semibold text-chalk-50">Season 1 is the beginning, not the end</h2>
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {TRACKS.map((t, i) => (
            <li key={t} className="surface p-5">
              <p className="text-xs text-chalk-500">Season {TRACK_META[t].season}</p>
              <p className="mt-1 font-display text-lg font-semibold text-chalk-50">{i + 1}. {TRACK_META[t].label}</p>
              <p className="mt-2 text-sm text-chalk-400">{TRACK_META[t].tagline}</p>
              <p className="mt-3 text-xs text-grass-400">{lessonsByTrack(t).length} lessons</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="mx-auto max-w-6xl px-4 pt-20 sm:px-6">
        <div className="surface grid gap-6 p-8 md:grid-cols-3">
          <div className="md:col-span-1">
            <h2 className="font-display text-2xl font-semibold text-chalk-50">Real data, labelled</h2>
            <p className="mt-2 text-sm text-chalk-400">Every fact in Pitchside carries its source and the season it was true for. If we can&apos;t verify something, we leave it blank.</p>
            <Link href="/about" className="mt-3 inline-block text-sm text-grass-400">How we handle data →</Link>
          </div>
          <ul className="grid grid-cols-3 gap-4 text-center md:col-span-2">
            {[[clubs.length, 'clubs, incl. the ISL'], [players.length, 'players'], [glossary.length, 'glossary terms']].map(([n, l]) => (
              <li key={l as string}><p className="font-display text-4xl text-chalk-50">{n}</p><p className="text-xs text-chalk-400">{l}</p></li>
            ))}
          </ul>
        </div>
      </section>
    </>
  )
}
