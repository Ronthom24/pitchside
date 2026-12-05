'use client'
import { useEffect } from 'react'
import { useUserState } from '@/lib/state/store'

/** Remembers the lesson you opened so "continue where you left off" works. Renders nothing. */
export default function LessonTracker({ id }: { id: string }) {
  const { open, ready } = useUserState()
  useEffect(() => { if (ready) open(id) }, [ready, id, open])
  return null
}
