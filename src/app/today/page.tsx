import type { Metadata } from 'next'
import OnThisDay from '@/components/OnThisDay'
import { history } from '@/lib/content'
import type { Dated } from '@/lib/onThisDay'

export const metadata: Metadata = { title: 'On this day in football', description: 'What happened in football on today’s date, from a verified timeline.' }

export default function Today() {
  const events: Dated[] = history.filter((e) => e.month && e.day).map((e) => ({ id: e.id, year: e.year, month: e.month!, day: e.day!, title: e.title, summary: e.summary }))
  return (
    <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Evergreen</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">On this day</h1>
      <div className="mt-6"><OnThisDay events={events} /></div>
    </div>
  )
}
