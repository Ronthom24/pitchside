'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight } from 'lucide-react'
import ClubBadge from '@/components/ClubBadge'
import { useUserState } from '@/lib/state/store'
import { EXPERIENCE, TASTE, TAG_LABEL, matchClubs, trackFromAnswer } from '@/lib/onboarding'
import { clubs, TRACK_META, lessonsByTrack } from '@/lib/content'

const QUESTIONS = [EXPERIENCE, ...TASTE]

export default function Onboarding() {
  const router = useRouter()
  const { setOnboarding, follow, state } = useUserState()
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<Record<string, boolean>>({})
  const [done, setDone] = useState(false)
  const [chosenClub, setChosenClub] = useState<string | null>(null)
  const q = QUESTIONS[step]
  const selected = Object.entries(picked).filter(([, v]) => v).map(([t]) => t)

  function toggle(tag: string) {
    setPicked((p) => {
      if (q.multi) return { ...p, [tag]: !p[tag] }
      const cleared = { ...p }
      q.options.forEach((o) => { cleared[o.tag] = false })
      return { ...cleared, [tag]: !p[tag] }
    })
  }
  const needsChoice = !q.multi
  const canNext = !needsChoice || q.options.some((o) => picked[o.tag])

  if (done) {
    const expTag = EXPERIENCE.options.find((o) => picked[o.tag])?.tag ?? 'newcomer'
    const track = trackFromAnswer(expTag)
    const tasteTags = selected.filter((t) => t !== expTag)
    const shortlist = matchClubs(tasteTags, clubs, 4)
    const first = lessonsByTrack(track)[0]
    const finish = () => {
      setOnboarding({ answers: selected, track, completedAt: new Date().toISOString(), shortlist: shortlist.map((m) => m.club.id) })
      if (chosenClub && !state.follows.clubs.includes(chosenClub)) follow('clubs', chosenClub)
      router.push(first ? `/learn/${first.id}` : '/learn')
    }
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6" data-testid="onboarding-result">
        <p className="eyebrow">Your path</p>
        <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">You start at: {TRACK_META[track].label}</h1>
        <p className="mt-3 text-chalk-400">{TRACK_META[track].tagline} {track !== 'newcomer' && 'The earlier lessons stay open if you want a refresher.'}</p>
        <h2 className="mt-10 font-display text-2xl font-semibold text-chalk-50">Clubs that fit you</h2>
        <p className="mt-1 text-sm text-chalk-400">Pick one to follow, or skip. You can change it any time.</p>
        <ul className="mt-4 space-y-3">
          {shortlist.map((m) => (
            <li key={m.club.id}>
              <button type="button" onClick={() => setChosenClub(chosenClub === m.club.id ? null : m.club.id)} aria-pressed={chosenClub === m.club.id}
                className={`surface flex w-full items-center gap-4 p-4 text-left transition-colors ${chosenClub === m.club.id ? '!border-grass-400' : 'surface-hover'}`}>
                <ClubBadge club={m.club} size={52} />
                <span className="min-w-0 flex-1"><span className="block font-semibold text-chalk-50">{m.club.name}</span>
                  <span className="block text-sm text-chalk-400">{m.matched.length ? `Matches: ${m.matched.map((t) => TAG_LABEL[t] ?? t).join(' · ')}` : m.club.nickname}</span></span>
                <span className="text-right text-sm text-chalk-400">{chosenClub === m.club.id ? 'Following' : 'Tap to follow'}</span>
              </button>
            </li>
          ))}
          {shortlist.length === 0 && <li className="text-chalk-400">No clubs matched everything. Browse them all in <Link href="/clubs" className="text-grass-400 underline underline-offset-2">Clubs</Link>.</li>}
        </ul>
        <p className="mt-4 text-xs text-chalk-500">Matches use each club&apos;s documented traits only. Traits are editorial judgements, so treat this as a starting point.</p>
        <button onClick={finish} className="btn btn-primary mt-8">Start learning <ArrowRight size={16} aria-hidden /></button>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <h1 className="sr-only">Find your starting point</h1>
      <p className="text-sm text-chalk-400">Question {step + 1} of {QUESTIONS.length}</p>
      <div className="mb-8 mt-2 h-1.5 overflow-hidden rounded-full bg-white/10" role="progressbar" aria-label="Onboarding progress" aria-valuenow={step + 1} aria-valuemin={1} aria-valuemax={QUESTIONS.length}>
        <div className="h-full rounded-full bg-grass-400 transition-all" style={{ width: `${((step + 1) / QUESTIONS.length) * 100}%` }} />
      </div>
      <fieldset>
        <legend className="font-display text-3xl font-semibold text-chalk-50">{q.question}</legend>
        {q.hint && <p className="mt-2 text-sm text-chalk-400">{q.hint}</p>}
        <div className="mt-6 grid gap-3">
          {q.options.map((o) => (
            <button key={o.tag} type="button" onClick={() => toggle(o.tag)} aria-pressed={!!picked[o.tag]}
              className={`min-h-14 rounded-2xl border px-5 py-4 text-left text-base transition-colors ${picked[o.tag] ? 'border-grass-400 bg-grass-500/15 text-chalk-50' : 'border-white/12 bg-white/[0.03] text-chalk-200 hover:bg-white/[0.07]'}`}>
              {o.label}
            </button>
          ))}
        </div>
      </fieldset>
      <div className="mt-8 flex items-center gap-3">
        {step > 0 && <button onClick={() => setStep(step - 1)} className="btn btn-ghost">Back</button>}
        <button disabled={!canNext} onClick={() => (step < QUESTIONS.length - 1 ? setStep(step + 1) : setDone(true))} className="btn btn-primary disabled:opacity-40">
          {step < QUESTIONS.length - 1 ? 'Next' : 'Show my path'} <ArrowRight size={16} aria-hidden />
        </button>
      </div>
    </div>
  )
}
