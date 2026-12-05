'use client'

import { useEffect } from 'react'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    if (process.env.NEXT_PUBLIC_SENTRY_DSN) import('@sentry/nextjs').then((S) => S.captureException(error))
  }, [error])
  return (
    <html lang="en"><body style={{ background: '#080d0b', color: '#d3dcd7', fontFamily: 'system-ui', display: 'grid', placeItems: 'center', minHeight: '100vh' }}>
      <div style={{ textAlign: 'center' }}>
        <h1>Something went wrong</h1>
        <p>It has been reported. Try again.</p>
        <button onClick={reset} style={{ padding: '10px 20px', borderRadius: 999, border: 0, background: '#3ddc84', fontWeight: 600 }}>Reload</button>
      </div>
    </body></html>
  )
}
