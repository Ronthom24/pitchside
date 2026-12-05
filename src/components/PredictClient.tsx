'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useUserState } from '@/lib/state/store'
import { getBrowserClient } from '@/lib/supabase/client'
import { isLocked, validGoals } from '@/lib/predictions'
import type { FixtureListItem } from '@/lib/football/data'

type Pred = { home: number; away: number; points: number | null }

export default function PredictClient({ fixtures, fake }: { fixtures: FixtureListItem[]; fake: boolean }) {
  const { session, accountsEnabled, ready } = useUserState()
  const [preds, setPreds] = useState<Record<number, Pred>>({})
  const [draft, setDraft] = useState<Record<number, { h: string; a: string }>>({})
  const [msg, setMsg] = useState<Record<number, string>>({})
  const [now] = useState(() => new Date())

  useEffect(() => {
    const sb = getBrowserClient()
    if (!sb || !session) return
    sb.from('predictions').select('fixture_id, home_goals, away_goals, points').then(({ data }) => {
      const m: Record<number, Pred> = {}
      for (const r of data ?? []) m[r.fixture_id] = { home: r.home_goals, away: r.away_goals, points: r.points }
      setPreds(m)
    })
  }, [session])

  if (!ready) return <div className="h-48" aria-busy="true" />
  if (!accountsEnabled) return <p className="surface p-6 text-chalk-400" data-testid="predict-off">Predictions need an account so your points and leagues are saved. Accounts are not switched on in this deployment yet.</p>
  if (!session) return <div className="surface p-6"><p className="text-chalk-200">Sign in to make predictions and join friend leagues. Your guest progress comes with you.</p><Link href="/signin" className="btn btn-primary mt-4">Sign in</Link></div>

  async function save(f: FixtureListItem) {
    const sb = getBrowserClient()!, d = draft[f.id] ?? { h: '', a: '' }
    const home = Number(d.h), away = Number(d.a)
    if (d.h === '' || d.a === '' || !validGoals(home) || !validGoals(away)) { setMsg((m) => ({ ...m, [f.id]: 'Enter whole numbers from 0 to 20.' })); return }
    const { error } = await sb.from('predictions').upsert({ user_id: session!.user.id, fixture_id: f.id, home_goals: home, away_goals: away })
    if (error) setMsg((m) => ({ ...m, [f.id]: /row-level|policy/i.test(error.message) ? 'Kick-off has passed: predictions are locked.' : error.message }))
    else { setPreds((p) => ({ ...p, [f.id]: { home, away, points: null } })); setMsg((m) => ({ ...m, [f.id]: 'Saved' })) }
  }

  const open = fixtures.filter((f) => f.homeGoals === null)
  const scored = Object.values(preds).filter((p) => p.points !== null)
  const total = scored.reduce((a, p) => a + (p.points ?? 0), 0)
  return (
    <div>
      {fake && <p role="alert" className="mb-4 rounded-lg bg-gold-500/15 px-3 py-2 text-sm text-gold-400">TEST DATA: synthetic fixtures.</p>}
      <p className="text-chalk-400">3 points for the exact score, 1 for the right result. Predictions lock at kick-off. You have <strong className="text-chalk-50">{total}</strong> points from {scored.length} scored predictions.</p>
      <ul className="mt-6 space-y-3">
        {open.map((f) => {
          const locked = isLocked(f.kickoff, now), p = preds[f.id], d = draft[f.id] ?? { h: p ? String(p.home) : '', a: p ? String(p.away) : '' }
          return (
            <li key={f.id} className="surface p-4">
              <p className="text-xs text-chalk-500">{new Date(f.kickoff).toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</p>
              <div className="mt-2 flex items-center gap-2">
                <span className="min-w-0 flex-1 truncate text-right font-semibold text-chalk-50">{f.home}</span>
                <input aria-label={`${f.home} goals`} inputMode="numeric" disabled={locked} value={d.h} onChange={(e) => setDraft((x) => ({ ...x, [f.id]: { ...d, h: e.target.value } }))} className="size-11 rounded-lg border border-white/15 bg-ink-850 text-center text-lg text-chalk-50" />
                <span className="text-chalk-500">-</span>
                <input aria-label={`${f.away} goals`} inputMode="numeric" disabled={locked} value={d.a} onChange={(e) => setDraft((x) => ({ ...x, [f.id]: { ...d, a: e.target.value } }))} className="size-11 rounded-lg border border-white/15 bg-ink-850 text-center text-lg text-chalk-50" />
                <span className="min-w-0 flex-1 truncate font-semibold text-chalk-50">{f.away}</span>
              </div>
              <div className="mt-3 flex items-center gap-3"><button disabled={locked} onClick={() => save(f)} className="btn btn-ghost !min-h-9 text-sm disabled:opacity-40">{p ? 'Update' : 'Save'} prediction</button>
                <span role="status" className="text-sm text-chalk-400">{locked ? 'Locked' : msg[f.id]}</span><Link href={`/matches/${f.id}`} className="ml-auto text-sm text-grass-400">Primer →</Link></div>
            </li>
          )
        })}
        {open.length === 0 && <li className="text-chalk-400">No upcoming fixtures to predict right now.</li>}
      </ul>
    </div>
  )
}
