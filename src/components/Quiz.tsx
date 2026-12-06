'use client'

import { useState } from 'react'
import Link from 'next/link'
import { CheckCircle2, XCircle, ArrowRight, RotateCcw } from 'lucide-react'
import type { QuizQuestion } from '@/lib/content'
import { useUserState } from '@/lib/state/store'
import { XP_LESSON, XP_PER_CORRECT } from '@/lib/state/model'

export default function Quiz({ lessonId, questions, next }: { lessonId: string; questions: QuizQuestion[]; next?: { id: string; title: string } }) {
  const { finishLesson, state } = useUserState()
  const [i, setI] = useState(0)
  const [picked, setPicked] = useState<number | null>(null)
  const [score, setScore] = useState(0)
  const [result, setResult] = useState<{ passed: boolean; firstTime: boolean } | null>(null)
  const alreadyDone = !!state.progress[lessonId]?.completedAt
  const nextLink = next ? { href: `/learn/${next.id}`, label: `Next: ${next.title}` } : { href: '/me', label: 'See your progress' }

  if (questions.length === 0) {
    return (
      <section className="surface mt-10 p-6" aria-labelledby="done-h">
        <h2 id="done-h" className="font-display text-xl font-semibold text-chalk-50">Finished reading?</h2>
        {result || alreadyDone ? (
          <div className="mt-4 flex flex-wrap items-center gap-3"><span className="chip" role="status"><CheckCircle2 size={14} className="text-grass-400 underline underline-offset-2" aria-hidden /> Lesson complete</span><Link href={nextLink.href} className="btn btn-primary">{nextLink.label} <ArrowRight size={16} aria-hidden /></Link></div>
        ) : (
          <button className="btn btn-primary mt-4" onClick={() => setResult(finishLesson(lessonId, 0, 0))}>Mark as done</button>
        )}
      </section>
    )
  }

  const q = questions[i]
  const answered = picked !== null
  const correct = answered && picked === q.answer

  function choose(n: number) {
    if (answered) return
    setPicked(n)
    if (n === q.answer) setScore((s) => s + 1)
  }
  function advance() {
    if (i + 1 < questions.length) { setI(i + 1); setPicked(null); return }
    setResult(finishLesson(lessonId, score, questions.length))
  }
  function retry() { setI(0); setPicked(null); setScore(0); setResult(null) }

  if (result) {
    return (
      <section className="surface mt-10 p-6" aria-labelledby="quiz-h" data-testid="quiz-result">
        <h2 id="quiz-h" className="font-display text-xl font-semibold text-chalk-50">{result.passed ? 'Nicely done' : 'Not quite yet'}</h2>
        <p className="mt-2 text-chalk-200" role="status">You got <strong>{score}</strong> of {questions.length}.
          {result.passed ? (result.firstTime ? ` +${XP_LESSON + score * XP_PER_CORRECT} XP and the lesson is complete.` : ' Already complete, best score kept.') : ' You need at least half to complete the lesson. Read it again and retry.'}</p>
        <div className="mt-5 flex flex-wrap gap-3">
          {result.passed && <Link href={nextLink.href} className="btn btn-primary">{nextLink.label} <ArrowRight size={16} aria-hidden /></Link>}
          <button onClick={retry} className="btn btn-ghost"><RotateCcw size={16} aria-hidden /> Try again</button>
        </div>
      </section>
    )
  }

  return (
    <section className="surface mt-10 p-6" aria-labelledby="quiz-h" data-testid="quiz">
      <p className="eyebrow">Check yourself · {i + 1} of {questions.length}</p>
      <h2 id="quiz-h" className="mt-2 font-display text-xl font-semibold text-chalk-50">{q.question}</h2>
      <div className="mt-4 grid gap-2" role="group" aria-labelledby="quiz-h">
        {q.options.map((o, n) => {
          const isPick = picked === n, isAns = answered && n === q.answer
          return (
            <button key={n} type="button" onClick={() => choose(n)} aria-pressed={isPick} disabled={answered && !isPick && !isAns}
              className={`min-h-12 rounded-xl border px-4 py-3 text-left text-[15px] transition-colors ${isAns ? 'border-grass-400 bg-grass-500/15 text-chalk-50' : isPick ? 'border-red-300 bg-red-500/15 text-chalk-50' : 'border-black/12 bg-black/[0.03] text-chalk-200 hover:bg-black/[0.07] disabled:opacity-50'}`}>
              {o}
            </button>
          )
        })}
      </div>
      {answered && (
        <div className="mt-4" role="status">
          <p className={`flex items-center gap-2 font-semibold ${correct ? 'text-grass-400' : 'text-red-700'}`}>{correct ? <CheckCircle2 size={18} aria-hidden /> : <XCircle size={18} aria-hidden />}{correct ? 'Correct' : 'Not quite'}</p>
          <p className="mt-1 text-sm text-chalk-300">{q.explanation}</p>
          <button onClick={advance} className="btn btn-primary mt-4">{i + 1 < questions.length ? 'Next question' : 'Finish'}</button>
        </div>
      )}
    </section>
  )
}
