'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import type { Session } from '@supabase/supabase-js'
import { getBrowserClient, accountsEnabled } from '@/lib/supabase/client'
import {
  emptyState, mergeStates, parseState, recordLesson, toggleFollow, completeOnboarding, openLesson, addXp,
  type UserState, type Onboarding, type DailyResult,
} from './model'

const KEY = 'pitchside:v2'

interface Ctx {
  state: UserState
  ready: boolean
  session: Session | null
  accountsEnabled: boolean
  syncing: boolean
  finishLesson: (id: string, score: number, total: number) => { passed: boolean; firstTime: boolean }
  open: (id: string) => void
  follow: (kind: 'clubs' | 'players', id: string) => void
  setOnboarding: (o: Onboarding) => void
  saveDaily: (day: string, r: DailyResult, xp: number) => void
  signOut: () => Promise<void>
}
const StateCtx = createContext<Ctx | null>(null)

export function useUserState(): Ctx {
  const c = useContext(StateCtx)
  if (!c) throw new Error('useUserState must be used inside <StateProvider>')
  return c
}

export default function StateProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<UserState>(emptyState)
  const [ready, setReady] = useState(false)
  const [session, setSession] = useState<Session | null>(null)
  const [syncing, setSyncing] = useState(false)
  const stateRef = useRef<UserState>(state)
  /** Single write path: keeps the ref (read by callbacks) and React state in step. */
  const commit = useCallback((next: UserState) => { stateRef.current = next; setState(next) }, [])
  const merged = useRef<string | null>(null)

  // 1. hydrate from localStorage (guest state)
  useEffect(() => {
    try { commit(parseState(JSON.parse(localStorage.getItem(KEY) ?? 'null'))) } catch { /* corrupt storage: start fresh */ }
    setReady(true)
  }, [commit])

  // 2. persist locally on every change
  useEffect(() => {
    if (!ready) return
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch { /* private mode / quota */ }
  }, [state, ready])

  // 3. auth session
  useEffect(() => {
    const sb = getBrowserClient()
    if (!sb) return
    sb.auth.getSession().then(({ data }) => setSession(data.session))
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s))
    return () => data.subscription.unsubscribe()
  }, [])

  // 4. on sign-in: pull remote, merge with guest state, push back
  useEffect(() => {
    const sb = getBrowserClient()
    if (!ready || !sb || !session || merged.current === session.user.id) return
    merged.current = session.user.id
    setSyncing(true)
    void (async () => {
      try {
        const { data } = await sb.from('profiles').select('state').eq('user_id', session.user.id).maybeSingle()
        const next = mergeStates(stateRef.current, parseState(data?.state))
        commit(next)
        await sb.from('profiles').upsert({ user_id: session.user.id, state: next, updated_at: new Date().toISOString() })
      } finally { setSyncing(false) }
    })()
  }, [ready, session, commit])

  // 5. debounce pushes while signed in
  useEffect(() => {
    const sb = getBrowserClient()
    if (!ready || !sb || !session || merged.current !== session.user.id) return
    const t = setTimeout(() => {
      sb.from('profiles').upsert({ user_id: session.user.id, state, updated_at: new Date().toISOString() }).then(() => {})
    }, 1200)
    return () => clearTimeout(t)
  }, [state, ready, session])

  const finishLesson = useCallback((id: string, score: number, total: number) => {
    const r = recordLesson(stateRef.current, id, score, total, new Date())
    commit(r.state)
    return { passed: r.passed, firstTime: r.firstTime }
  }, [commit])
  const open = useCallback((id: string) => commit(openLesson(stateRef.current, id)), [commit])
  const follow = useCallback((kind: 'clubs' | 'players', id: string) => commit(toggleFollow(stateRef.current, kind, id)), [commit])
  const setOnboarding = useCallback((o: Onboarding) => commit(completeOnboarding(stateRef.current, o)), [commit])
  const saveDaily = useCallback((day: string, r: DailyResult, xp: number) => {
    const s = stateRef.current
    const had = s.daily[day]?.solved
    const next = { ...s, daily: { ...s.daily, [day]: r } }
    commit(r.solved && !had ? addXp(next, xp, new Date()) : next)
  }, [commit])
  const signOut = useCallback(async () => { await getBrowserClient()?.auth.signOut(); merged.current = null }, [])

  const value = useMemo<Ctx>(() => ({
    state, ready, session, accountsEnabled, syncing, finishLesson, open, follow, setOnboarding, saveDaily, signOut,
  }), [state, ready, session, syncing, finishLesson, open, follow, setOnboarding, saveDaily, signOut])
  return <StateCtx.Provider value={value}>{children}</StateCtx.Provider>
}
