'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useUserState } from '@/lib/state/store'
import { getBrowserClient } from '@/lib/supabase/client'
import { LEAGUE_CODE, cleanNickname } from '@/lib/predictions'

interface League { id: string; code: string; name: string }
interface Row { user_id: string; nickname: string; points: number; predictions: number; exact: number }

export default function LeaguesClient() {
  const { session, accountsEnabled, ready } = useUserState()
  const [leagues, setLeagues] = useState<League[]>([])
  const [open, setOpen] = useState<League | null>(null)
  const [table, setTable] = useState<Row[]>([])
  const [name, setName] = useState(''), [nick, setNick] = useState(''), [code, setCode] = useState('')
  const [err, setErr] = useState('')

  const load = useCallback(async () => {
    const sb = getBrowserClient()
    if (!sb || !session) return
    const { data } = await sb.from('leagues').select('id, code, name').order('created_at')
    setLeagues(data ?? [])
  }, [session])
  useEffect(() => { load() }, [load])

  async function show(l: League) {
    const sb = getBrowserClient()!
    setOpen(l)
    const { data, error } = await sb.rpc('league_table', { p_league: l.id })
    if (error) setErr(error.message); else setTable((data ?? []).map((r: Row) => ({ ...r, points: Number(r.points), predictions: Number(r.predictions), exact: Number(r.exact) })))
  }
  async function create(e: React.FormEvent) {
    e.preventDefault(); setErr('')
    const sb = getBrowserClient()!, n = cleanNickname(nick)
    if (name.trim().length < 2 || n.length < 2) { setErr('Give the league a name and pick a nickname (2+ characters).'); return }
    const { data, error } = await sb.from('leagues').insert({ name: name.trim(), owner: session!.user.id }).select('id, code, name').single()
    if (error || !data) { setErr(error?.message ?? 'Could not create the league'); return }
    const j = await sb.from('league_members').insert({ league_id: data.id, user_id: session!.user.id, nickname: n })
    if (j.error) { setErr(j.error.message); return }
    setName(''); await load(); show(data)
  }
  async function join(e: React.FormEvent) {
    e.preventDefault(); setErr('')
    const c = code.trim().toUpperCase(), n = cleanNickname(nick)
    if (!LEAGUE_CODE.test(c)) { setErr('League codes are 6 letters or numbers.'); return }
    if (n.length < 2) { setErr('Pick a nickname (2+ characters).'); return }
    const { error } = await getBrowserClient()!.rpc('join_league', { p_code: c, p_nickname: n })
    if (error) setErr(error.message); else { setCode(''); await load() }
  }

  if (!ready) return <div className="h-48" aria-busy="true" />
  if (!accountsEnabled) return <p className="surface p-6 text-chalk-400">Leagues need accounts, which are not switched on in this deployment yet.</p>
  if (!session) return <div className="surface p-6"><p className="text-chalk-200">Sign in to create or join a league.</p><Link href="/signin" className="btn btn-primary mt-4">Sign in</Link></div>

  const input = 'w-full rounded-xl border border-white/15 bg-ink-900 px-4 py-2.5 text-chalk-50 placeholder:text-chalk-500'
  return (
    <div className="space-y-10">
      {err && <p role="alert" className="text-sm text-red-300">{err}</p>}
      <section aria-labelledby="mine"><h2 id="mine" className="font-display text-2xl font-semibold text-chalk-50">My leagues</h2>
        <ul className="mt-3 space-y-2">{leagues.map((l) => <li key={l.id}><button onClick={() => show(l)} className="surface surface-hover flex w-full items-center justify-between p-4 text-left"><span className="font-semibold text-chalk-50">{l.name}</span><span className="chip">code {l.code}</span></button></li>)}
          {leagues.length === 0 && <li className="text-chalk-400">None yet.</li>}</ul></section>
      {open && (
        <section aria-labelledby="tbl" className="surface p-5"><h2 id="tbl" className="font-display text-xl font-semibold text-chalk-50">{open.name}</h2>
          <p className="mt-1 text-sm text-chalk-400">Invite friends with the code <strong className="text-chalk-50">{open.code}</strong>.</p>
          <ol className="mt-4 space-y-1.5">{table.map((r, i) => <li key={r.user_id} className="flex items-baseline gap-3"><span className="w-5 text-chalk-500">{i + 1}</span><span className="flex-1 text-chalk-50">{r.nickname}</span><span className="text-xs text-chalk-500">{r.predictions} predicted · {r.exact} exact</span><span className="w-10 text-right font-semibold text-chalk-50">{r.points}</span></li>)}</ol></section>
      )}
      <div className="grid gap-6 sm:grid-cols-2">
        <form onSubmit={create} className="surface space-y-3 p-5"><h2 className="font-display text-xl font-semibold text-chalk-50">Create a league</h2>
          <label className="block text-sm text-chalk-200">League name<input value={name} onChange={(e) => setName(e.target.value)} className={input} maxLength={40} /></label>
          <label className="block text-sm text-chalk-200">Your nickname<input value={nick} onChange={(e) => setNick(e.target.value)} className={input} maxLength={24} /></label>
          <button className="btn btn-primary">Create</button></form>
        <form onSubmit={join} className="surface space-y-3 p-5"><h2 className="font-display text-xl font-semibold text-chalk-50">Join with a code</h2>
          <label className="block text-sm text-chalk-200">League code<input value={code} onChange={(e) => setCode(e.target.value)} className={`${input} uppercase`} maxLength={6} /></label>
          <label className="block text-sm text-chalk-200">Your nickname<input value={nick} onChange={(e) => setNick(e.target.value)} className={input} maxLength={24} /></label>
          <button className="btn btn-primary">Join</button></form>
      </div>
    </div>
  )
}
