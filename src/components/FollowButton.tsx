'use client'

import { Check, Plus } from 'lucide-react'
import { useUserState } from '@/lib/state/store'

export default function FollowButton({ kind, id, name, size = 'md' }: { kind: 'clubs' | 'players'; id: string; name: string; size?: 'sm' | 'md' }) {
  const { state, follow, ready } = useUserState()
  const on = ready && state.follows[kind].includes(id)
  return (
    <button type="button" onClick={() => follow(kind, id)} aria-pressed={on} aria-label={`${on ? 'Unfollow' : 'Follow'} ${name}`}
      className={`btn ${on ? 'btn-ghost !text-grass-400' : 'btn-primary'} ${size === 'sm' ? '!min-h-9 !px-3 !text-sm' : ''}`}>
      {on ? <Check size={16} aria-hidden /> : <Plus size={16} aria-hidden />} {on ? 'Following' : 'Follow'}
    </button>
  )
}
