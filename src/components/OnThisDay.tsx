'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { onThisDay, type Dated } from '@/lib/onThisDay'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

export default function OnThisDay({ events }: { events: Dated[] }) {
  const [now, setNow] = useState<Date | null>(null)
  useEffect(() => setNow(new Date()), [])
  if (!now) return <div className="h-40" aria-busy="true" />
  const { today, next } = onThisDay(events, now.getMonth() + 1, now.getDate())
  const card = (e: Dated, showDate: boolean) => (
    <li key={e.id} className="surface p-5"><p className="text-sm font-semibold text-grass-400">{showDate ? `${e.day} ${MONTHS[e.month - 1]} ` : ''}{e.year}</p><p className="mt-1 font-display text-xl font-semibold text-chalk-50">{e.title}</p><p className="mt-1 text-sm text-chalk-400">{e.summary}</p></li>
  )
  return (
    <div>
      <p className="text-chalk-400">{now.getDate()} {MONTHS[now.getMonth()]}</p>
      {today.length > 0 ? <ul className="mt-4 space-y-3" data-testid="today-list">{today.map((e) => card(e, false))}</ul> : (
        <><p className="mt-4 text-chalk-200" data-testid="today-none">Nothing in our verified timeline happened on this date. Coming up next:</p><ul className="mt-4 space-y-3">{next.map((e) => card(e, true))}</ul></>
      )}
      <p className="mt-8 text-sm text-chalk-500">We only list events with a firmly documented date, so some days are empty. <Link href="/history" className="text-grass-400 underline underline-offset-2">Browse the full timeline</Link>.</p>
    </div>
  )
}
