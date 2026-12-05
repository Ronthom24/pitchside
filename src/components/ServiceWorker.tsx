'use client'
import { useEffect } from 'react'

/** Registers the service worker (offline shell + web push). No-op in dev so HMR is not confused by caching. */
export default function ServiceWorker() {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return
    navigator.serviceWorker.register('/sw.js').catch(() => {})
  }, [])
  return null
}
