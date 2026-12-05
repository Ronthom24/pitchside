'use client'

import Link from 'next/link'
import { ArrowRight, Flame } from 'lucide-react'
import { useUserState } from '@/lib/state/store'
import { streakOf, isDone } from '@/lib/state/model'
import { dayKey } from '@/lib/dates'
import { allLessonsInOrder } from '@/lib/content'

/** Returning-visitor strip. Renders nothing for first-time visitors so the landing page stays clean. */
export default function HomeContinue() {
  const { state, ready } = useUserState()
  if (!ready) return <div className="h-24" aria-hidden />
  const all = allLessonsInOrder()
  const done = all.filter((l) => isDone(state, l.id)).length
  if (!done && !state.onboarding && !state.lastLesson) return null
  const next = (state.lastLesson && !isDone(state, state.lastLesson) ? all.find((l) => l.id === state.lastLesson) : undefined) ?? all.find((l) => !isDone(state, l.id))
  const s = streakOf(state.activity, dayKey())
  return (
    <section aria-label="Continue learning" className="mx-auto max-w-6xl px-4 pt-6 sm:px-6">
      <div className="surface flex flex-wrap items-center gap-4 p-5">
        <div className="min-w-0 flex-1">
          <p className="eyebrow">Welcome back</p>
          {next ? <p className="mt-1 truncate text-lg font-semibold text-chalk-50">Next up: {next.title}</p> : <p className="mt-1 text-lg font-semibold text-chalk-50">You finished the whole path. Try today&apos;s puzzle.</p>}
          <p className="mt-0.5 text-sm text-chalk-400">{done} of {all.length} lessons done</p>
        </div>
        <span className="chip"><Flame size={14} className="text-gold-400" aria-hidden /> {s.current}-day streak</span>
        <Link href={next ? `/learn/${next.id}` : '/daily'} className="btn btn-primary">{next ? 'Continue' : 'Play'} <ArrowRight size={16} aria-hidden /></Link>
      </div>
    </section>
  )
}
