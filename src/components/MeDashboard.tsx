'use client'

import Link from 'next/link'
import { Flame, Zap, Trophy } from 'lucide-react'
import ClubBadge from '@/components/ClubBadge'
import ClubFeed from "@/components/ClubFeed"
import NotifyToggle from "@/components/NotifyToggle"
import { getBrowserClient } from "@/lib/supabase/client"
import { useEffect, useState } from "react"
import FollowButton from '@/components/FollowButton'
import { useUserState } from '@/lib/state/store'
import { footballIq, isDone, streakOf, totalXp, IQ_WEIGHTS } from '@/lib/state/model'
import { dayKey } from '@/lib/dates'
import { lessons, getClub, getPlayer, TRACK_META } from '@/lib/content'
import { TRACKS, type Track } from '@/lib/content/schema'

export default function MeDashboard() {
  const { state, ready, session, accountsEnabled } = useUserState()
  const [predStats, setPredStats] = useState({ points: 0, made: 0 })
  useEffect(() => {
    const sb = getBrowserClient()
    if (!sb || !session) return
    sb.from('predictions').select('points').not('points', 'is', null).then(({ data }) => setPredStats({ points: (data ?? []).reduce((a, r) => a + (r.points ?? 0), 0), made: (data ?? []).length }))
  }, [session])
  if (!ready) return <div className="h-96" aria-hidden />

  const streak = streakOf(state.activity, dayKey())
  const done = {} as Record<Track, number>, total = {} as Record<Track, number>
  for (const t of TRACKS) {
    const ls = lessons.filter((l) => l.track === t)
    total[t] = ls.length; done[t] = ls.filter((l) => isDone(state, l.id)).length
  }
  const scored = Object.values(state.progress).filter((p) => p.total > 0 && p.completedAt)
  const avgQuiz = scored.length ? scored.reduce((a, p) => a + p.bestScore / p.total, 0) / scored.length : 0
  const dailySolved = Object.values(state.daily).filter((d) => d.solved).length
  const iq = footballIq({ lessonsDone: done, lessonsTotal: total, avgQuiz, dailySolved, predictionPoints: predStats.points, predictionsMade: predStats.made })
  const followedClubs = state.follows.clubs.map(getClub).filter((c) => !!c)
  const followedPlayers = state.follows.players.map(getPlayer).filter((p) => !!p)

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Me</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Your Pitchside</h1>

      <section className="mt-8 grid gap-4 sm:grid-cols-3" aria-label="Stats">
        <div className="surface p-5"><Flame className="text-gold-400" aria-hidden /><p className="mt-3 font-display text-4xl text-chalk-50" data-testid="streak">{streak.current}</p><p className="text-sm text-chalk-400">day streak · best {streak.longest}</p></div>
        <div className="surface p-5"><Zap className="text-grass-400 underline underline-offset-2" aria-hidden /><p className="mt-3 font-display text-4xl text-chalk-50">{totalXp(state)}</p><p className="text-sm text-chalk-400">XP earned</p></div>
        <div className="surface p-5"><Trophy className="text-gold-400" aria-hidden /><p className="mt-3 font-display text-4xl text-chalk-50" data-testid="iq">{iq.score}</p><p className="text-sm text-chalk-400">Football IQ (0-1000)</p></div>
      </section>
      <details className="mt-3 text-sm text-chalk-400">
        <summary className="cursor-pointer text-chalk-200">How Football IQ is calculated</summary>
        <p className="mt-2">Lessons completed {iq.parts.lessons}/{IQ_WEIGHTS.lessons} (later levels count more) · quiz accuracy {iq.parts.quiz}/{IQ_WEIGHTS.quiz} · daily puzzles solved {iq.parts.daily}/{IQ_WEIGHTS.daily} (30 solves for full marks) · prediction accuracy {iq.parts.predictions}/{IQ_WEIGHTS.predictions} (needs 10+ predictions).</p>
      </details>

      <section className="mt-12" aria-labelledby="path-h">
        <h2 id="path-h" className="font-display text-2xl font-semibold text-chalk-50">Your path</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {TRACKS.map((t) => (
            <li key={t} className="surface p-4"><div className="flex items-baseline justify-between"><p className="font-semibold text-chalk-50">{TRACK_META[t].label}</p><p className="text-sm text-chalk-400">{done[t]}/{total[t]}</p></div>
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-black/10"><div className="h-full rounded-full bg-grass-400" style={{ width: `${(done[t] / total[t]) * 100}%` }} /></div></li>
          ))}
        </ul>
        <Link href="/learn" className="mt-4 inline-block text-sm text-grass-400">Open the learning path →</Link>
      </section>

      <section className="mt-12" aria-labelledby="clubs-h">
        <h2 id="clubs-h" className="font-display text-2xl font-semibold text-chalk-50">My clubs</h2>
        {followedClubs.length === 0 ? (
          <p className="mt-3 text-chalk-400">You aren&apos;t following any clubs yet. <Link href="/clubs" className="text-grass-400 underline underline-offset-2">Find one</Link> or <Link href="/start" className="text-grass-400 underline underline-offset-2">take the 60-second quiz</Link>.</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {followedClubs.map((c) => (
              <li key={c!.id} className="surface flex items-center gap-4 p-4">
                <ClubBadge club={c!} size={48} />
                <Link href={`/clubs/${c!.id}`} className="min-w-0 flex-1"><span className="block font-semibold text-chalk-50">{c!.name}</span><span className="block truncate text-sm text-chalk-400">{c!.nickname ?? c!.city}</span></Link>
                <FollowButton kind="clubs" id={c!.id} name={c!.name} size="sm" />
              </li>
            ))}
          </ul>
        )}
        <ClubFeed />
      </section>

      <section className="mt-12" aria-labelledby="players-h">
        <h2 id="players-h" className="font-display text-2xl font-semibold text-chalk-50">My players</h2>
        {followedPlayers.length === 0 ? <p className="mt-3 text-chalk-400">None yet. <Link href="/players" className="text-grass-400 underline underline-offset-2">Browse players</Link>.</p> : (
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {followedPlayers.map((p) => (
              <li key={p!.id} className="surface flex items-center gap-3 p-4"><Link href={`/players/${p!.id}`} className="min-w-0 flex-1"><span className="block font-semibold text-chalk-50">{p!.name}</span><span className="text-sm text-chalk-400">{p!.position}</span></Link><FollowButton kind="players" id={p!.id} name={p!.name} size="sm" /></li>
            ))}
          </ul>
        )}
      </section>

      <section className="surface mt-12 p-6" aria-labelledby="acct-h">
        <h2 id="acct-h" className="font-display text-xl font-semibold text-chalk-50">Account and notifications</h2>
        {!accountsEnabled ? <p className="mt-2 text-sm text-chalk-400">Progress is saved on this device. Cross-device sync turns on when accounts are enabled for this deployment.</p>
          : session ? <p className="mt-2 text-sm text-chalk-400">Signed in as {session.user.email}. Progress syncs across your devices. <Link href="/signin" className="text-grass-400 underline underline-offset-2">Manage</Link></p>
          : <p className="mt-2 text-sm text-chalk-400">You&apos;re a guest. <Link href="/signin" className="text-grass-400 underline underline-offset-2">Sign in</Link> to keep your streak and sync across devices.</p>}
        <div className="mt-5 border-t border-black/10 pt-5"><NotifyToggle /></div>
      </section>
    </div>
  )
}
