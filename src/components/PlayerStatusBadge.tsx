import type { PlayerStatus } from '@/lib/players/status'
import { STATUS_LABEL } from '@/lib/players/db'

const STYLE: Record<PlayerStatus, string> = {
  active: 'bg-grass-500/15 text-grass-400 ring-grass-500/30',
  retired: 'bg-white/8 text-chalk-200 ring-white/20',
  deceased: 'bg-white/8 text-chalk-200 ring-white/20',
  unconfirmed: 'bg-gold-500/15 text-gold-400 ring-gold-500/30',
}
export default function PlayerStatusBadge({ status }: { status: PlayerStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ${STYLE[status]}`}>{STATUS_LABEL[status]}</span>
}
