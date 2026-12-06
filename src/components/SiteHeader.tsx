'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { BookOpen, CalendarDays, Compass, Flame, Gamepad2, User } from 'lucide-react'
import { useUserState } from '@/lib/state/store'
import { streakOf } from '@/lib/state/model'
import { dayKey } from '@/lib/dates'

const NAV = [
  { href: '/learn', label: 'Learn', icon: BookOpen },
  { href: '/matches', label: 'Matches', icon: CalendarDays },
  { href: '/play', label: 'Play', icon: Gamepad2 },
  { href: '/explore', label: 'Explore', icon: Compass },
  { href: '/me', label: 'Me', icon: User },
]

function Streak() {
  const { state, ready } = useUserState()
  if (!ready) return <span className="w-14" aria-hidden />
  const s = streakOf(state.activity, dayKey())
  return (
    <Link href="/me" className="chip hover:bg-black/10" aria-label={`${s.current} day streak`} title={s.activeToday ? 'Streak kept today' : 'Do something today to keep your streak'}>
      <Flame size={14} className={s.activeToday ? 'text-gold-400' : 'text-chalk-500'} aria-hidden /> {s.current}
    </Link>
  )
}

export default function SiteHeader() {
  const path = usePathname()
  const active = (href: string) => path === href || path.startsWith(href + '/')
  return (
    <>
      <header className="sticky top-0 z-40 border-b-2 border-chalk-50 bg-ink-950/95 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-6xl items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-display text-2xl font-extrabold tracking-tight text-chalk-50">
            <span aria-hidden className="grid size-7 place-items-center rounded-full border-2 border-chalk-50 bg-flood-400 text-[13px]">⚽</span>
            Pitch<span className="-ml-2 text-flood-500">side</span>
          </Link>
          <nav aria-label="Main" className="ml-4 hidden items-center gap-1 md:flex">
            {NAV.map((n) => (
              <Link key={n.href} href={n.href} aria-current={active(n.href) ? 'page' : undefined}
                className={`rounded-full px-3.5 py-1.5 text-sm font-bold transition-colors ${active(n.href) ? 'border-2 border-chalk-50 bg-flood-400 text-chalk-50' : 'border-2 border-transparent text-chalk-300 hover:border-chalk-50 hover:bg-white'}`}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-2"><Streak /></div>
        </div>
      </header>
      <nav aria-label="Main (mobile)" className="fixed inset-x-0 bottom-0 z-40 border-t-2 border-chalk-50 bg-ink-950/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden">
        <ul className="mx-auto grid max-w-md grid-cols-5">
          {NAV.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link href={href} aria-current={active(href) ? 'page' : undefined}
                className={`flex min-h-14 flex-col items-center justify-center gap-0.5 text-[11px] font-bold ${active(href) ? 'bg-flood-400 text-chalk-50' : 'text-chalk-300'}`}>
                <Icon size={20} aria-hidden /> {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  )
}
