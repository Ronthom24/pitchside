'use client'

import { useEffect, useState } from 'react'
import { getBrowserClient } from '@/lib/supabase/client'

export default function AuthCallback() {
  const [err, setErr] = useState('')
  useEffect(() => {
    const sb = getBrowserClient()
    const code = new URLSearchParams(location.search).get('code')
    if (!sb) { location.replace('/'); return }
    ;(async () => {
      if (code) {
        const { error } = await sb.auth.exchangeCodeForSession(code)
        if (error) { setErr(error.message); return }
      }
      location.replace('/me')
    })()
  }, [])
  return <div className="mx-auto max-w-md px-4 py-24 text-center text-chalk-400" role="status">{err ? `Sign-in failed: ${err}` : 'Signing you in…'}</div>
}
