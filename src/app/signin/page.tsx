'use client'

import { useState } from 'react'
import { getBrowserClient, accountsEnabled } from '@/lib/supabase/client'
import { useUserState } from '@/lib/state/store'

export default function SignIn() {
  const { session, signOut } = useUserState()
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const [msg, setMsg] = useState('')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    const sb = getBrowserClient()
    if (!sb) return
    setStatus('sending')
    const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${location.origin}/auth/callback` } })
    if (error) { setStatus('error'); setMsg(error.message) } else setStatus('sent')
  }

  return (
    <div className="mx-auto max-w-md px-4 py-16">
      <h1 className="font-display text-3xl font-semibold text-chalk-50">Save your progress</h1>
      {!accountsEnabled ? (
        <p className="mt-4 text-chalk-400" data-testid="accounts-off">Accounts are not switched on in this deployment yet. Everything works as a guest: your progress and follows are saved on this device.</p>
      ) : session ? (
        <div className="mt-6">
          <p className="text-chalk-400">Signed in as <strong className="text-chalk-50">{session.user.email}</strong>. Your progress syncs across devices.</p>
          <button onClick={signOut} className="btn btn-ghost mt-5">Sign out</button>
        </div>
      ) : status === 'sent' ? (
        <p className="mt-4 text-chalk-200" role="status">Check <strong>{email}</strong> for a sign-in link. Anything you did as a guest is kept and merged into your account.</p>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-4">
          <p className="text-chalk-400">No password. We email you a link. Your guest progress is merged in, nothing is lost.</p>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm text-chalk-200">Email</label>
            <input id="email" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-white/15 bg-ink-900 px-4 py-3 text-chalk-50 placeholder:text-chalk-500" placeholder="you@example.com" />
          </div>
          <button disabled={status === 'sending'} className="btn btn-primary w-full">{status === 'sending' ? 'Sending…' : 'Email me a link'}</button>
          {status === 'error' && <p role="alert" className="text-sm text-red-card">{msg}</p>}
        </form>
      )}
    </div>
  )
}
