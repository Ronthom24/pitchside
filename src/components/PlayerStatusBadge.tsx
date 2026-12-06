import type { PlayerStatus } from '@/lib/players/status'
import { STATUS_LABEL } from '@/lib/players/db'

const STYLE: Record<PlayerStatus, string> = {
  active: 'bg-grass-500 text-ink-950',
  retired: 'bg-ink-800 text-chalk-50',
  deceased: 'bg-chalk-50 text-ink-950',
  unconfirmed: 'bg-gold-400 text-ink-950',
}
export default function PlayerStatusBadge({ status }: { status: PlayerStatus }) {
  return <span className={`inline-block rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider ${STYLE[status]}`}>{STATUS_LABEL[status]}</span>
}
