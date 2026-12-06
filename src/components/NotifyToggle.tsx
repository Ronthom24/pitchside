'use client'

import { useEffect, useState } from 'react'
import { Bell, BellOff } from 'lucide-react'
import { useUserState } from '@/lib/state/store'
import { getBrowserClient } from '@/lib/supabase/client'
import { urlBase64ToUint8Array } from '@/lib/push'

const VAPID = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY

/** Opt-in match-day notifications: a primer before kick-off and a recap after, for clubs you follow. */
export default function NotifyToggle() {
  const { session, state, accountsEnabled } = useUserState()
  const [supported, setSupported] = useState(false)
  const [on, setOn] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    const ok = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window && !!VAPID
    setSupported(ok)
    if (ok) navigator.serviceWorker.getRegistration().then((r) => r?.pushManager.getSubscription()).then((s) => setOn(!!s))
  }, [])

  // keep the server-side copy of followed clubs current
  useEffect(() => {
    const sb = getBrowserClient()
    if (!on || !sb || !session) return
    navigator.serviceWorker.getRegistration().then((r) => r?.pushManager.getSubscription()).then((s) => {
      if (s) sb.from('push_subscriptions').update({ follows: state.follows.clubs }).eq('endpoint', s.endpoint)
    })
  }, [on, session, state.follows.clubs])

  if (!accountsEnabled || !supported) return <p className="text-sm text-chalk-500">Match-day notifications need an account and a browser that supports web push{!VAPID ? ' (not configured in this deployment yet)' : ''}.</p>
  if (!session) return <p className="text-sm text-chalk-400">Sign in to turn on match-day notifications.</p>

  async function enable() {
    setMsg('')
    const perm = await Notification.requestPermission()
    if (perm !== 'granted') { setMsg('Notifications are blocked in your browser settings.'); return }
    const reg = await navigator.serviceWorker.ready
    const sub = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToUint8Array(VAPID!) })
    const json = sub.toJSON()
    const { error } = await getBrowserClient()!.from('push_subscriptions').upsert({ user_id: session!.user.id, endpoint: sub.endpoint, keys: json.keys, follows: state.follows.clubs })
    if (error) { setMsg(error.message); return }
    setOn(true)
  }
  async function disable() {
    const reg = await navigator.serviceWorker.getRegistration(), sub = await reg?.pushManager.getSubscription()
    if (sub) { await getBrowserClient()!.from('push_subscriptions').delete().eq('endpoint', sub.endpoint); await sub.unsubscribe() }
    setOn(false)
  }
  return (
    <div>
      <button onClick={on ? disable : enable} aria-pressed={on} className="btn btn-ghost">{on ? <BellOff size={16} aria-hidden /> : <Bell size={16} aria-hidden />} {on ? 'Turn off match-day notifications' : 'Turn on match-day notifications'}</button>
      <p className="mt-2 text-xs text-chalk-500">A short primer before kick-off and a recap after full time, only for clubs you follow.</p>
      {msg && <p role="alert" className="mt-2 text-sm text-red-300">{msg}</p>}
    </div>
  )
}
