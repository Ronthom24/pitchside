'use client'

import Link from 'next/link'
import { CheckCircle2, Circle, ArrowRight } from 'lucide-react'
import { useUserState } from '@/lib/state/store'
import { isDone } from '@/lib/state/model'
import type { Track } from '@/lib/content/schema'

export interface PathLesson { id: string; title: string; summary: string }
export interface PathTrack { track: Track; label: string; tagline: string; season: number; lessons: PathLesson[] }

export default function LearnPath({ tracks }: { tracks: PathTrack[] }) {
  const { state, ready } = useUserState()
  const all = tracks.flatMap((t) => t.lessons)
  const doneCount = ready ? all.filter((l) => isDone(state, l.id)).length : 0
  const startTrack = ready ? state.onboarding?.track : undefined
  const resume = ready ? (state.lastLesson && !isDone(state, state.lastLesson) ? all.find((l) => l.id === state.lastLesson) : undefined) ?? all.find((l) => !isDone(state, l.id)) : undefined

  return (
    <div>
      {ready && (
        <div className="surface mb-10 flex flex-wrap items-center gap-4 p-5" data-testid="continue-card">
          <div className="min-w-0 flex-1">
            <p className="eyebrow">{doneCount === 0 ? 'Start here' : 'Continue where you left off'}</p>
            <p className="mt-1 truncate text-lg font-semibold text-chalk-50">{resume ? resume.title : 'You have finished every lesson'}</p>
            <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Lessons completed" aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={all.length}>
              <div className="h-full rounded-full bg-grass-400" style={{ width: `${(doneCount / all.length) * 100}%` }} />
            </div>
            <p className="mt-1.5 text-xs text-chalk-400">{doneCount} of {all.length} lessons complete</p>
          </div>
          {resume && <Link href={`/learn/${resume.id}`} className="btn btn-primary">{doneCount === 0 ? 'Start' : 'Continue'} <ArrowRight size={16} aria-hidden /></Link>}
          {!state.onboarding && <Link href="/start" className="text-sm text-grass-400">Personalise my path →</Link>}
        </div>
      )}

      {tracks.map((t) => {
        const d = ready ? t.lessons.filter((l) => isDone(state, l.id)).length : 0
        const isStart = startTrack === t.track
        return (
          <section key={t.track} className="mb-12" aria-labelledby={`t-${t.track}`}>
            <div className="flex flex-wrap items-baseline gap-x-3">
              <p className="eyebrow">Season {t.season}</p>
              <h2 id={`t-${t.track}`} className="font-display text-2xl font-semibold text-chalk-50">{t.label}</h2>
              {isStart && <span className="chip !text-grass-400">Your starting level</span>}
              <span className="ml-auto text-sm text-chalk-400">{d}/{t.lessons.length}</span>
            </div>
            <p className="mt-1 text-sm text-chalk-400">{t.tagline}</p>
            <ol className="mt-4 grid gap-2.5 sm:grid-cols-2">
              {t.lessons.map((l, i) => {
                const done = ready && isDone(state, l.id)
                return (
                  <li key={l.id}>
                    <Link href={`/learn/${l.id}`} className="surface surface-hover flex h-full items-start gap-3 p-4">
                      {done ? <CheckCircle2 className="mt-0.5 shrink-0 text-grass-400" size={20} aria-label="Completed" /> : <Circle className="mt-0.5 shrink-0 text-chalk-500" size={20} aria-hidden />}
                      <span className="min-w-0"><span className="block text-[15px] font-semibold text-chalk-50">{i + 1}. {l.title}</span><span className="mt-0.5 block text-sm text-chalk-400">{l.summary}</span></span>
                    </Link>
                  </li>
                )
              })}
            </ol>
          </section>
        )
      })}
    </div>
  )
}
