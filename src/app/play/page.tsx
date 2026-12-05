import type { Metadata } from 'next'
import Link from 'next/link'
import { Brain, Swords, Target } from 'lucide-react'
export const metadata: Metadata = { title: 'Play', description: 'Daily puzzle, score predictions with friends, and your Football IQ.' }

export default function Play() {
  const cards = [
    { href: '/daily', icon: Target, t: 'Daily puzzle', d: 'Guess the mystery player or club in six tries. Share the result without spoilers.' },
    { href: '/predict', icon: Swords, t: 'Predict the match', d: 'Call the score before kick-off, earn points, and compete in a private league with friends.' },
    { href: '/me', icon: Brain, t: 'Football IQ', d: 'One score that grows with lessons, quizzes, puzzles and predictions. The formula is public.' },
  ]
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Play</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Little reasons to come back</h1>
      <ul className="mt-8 grid gap-4 sm:grid-cols-3">{cards.map((c) => <li key={c.href}><Link href={c.href} className="surface surface-hover block h-full p-6"><c.icon className="text-grass-400 underline underline-offset-2" aria-hidden /><p className="mt-4 font-display text-xl font-semibold text-chalk-50">{c.t}</p><p className="mt-2 text-sm text-chalk-400">{c.d}</p></Link></li>)}</ul>
    </div>
  )
}
