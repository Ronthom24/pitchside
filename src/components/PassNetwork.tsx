import StatsPitch from './StatsPitch'
import type { TeamRec } from '@/lib/classics/derive'

const short = (n: string) => n.split(' ').slice(-1)[0]

/** Average pass positions of the starting XI (until the first substitution); line thickness = passes between two players. */
export default function PassNetwork({ team }: { team: TeamRec }) {
  const { nodes, edges, untilMinute } = team.network
  const pos = new Map(nodes.map((n) => [n.player, n]))
  const max = Math.max(1, ...edges.map((e) => e.count)), maxP = Math.max(1, ...nodes.map((n) => n.passes))
  return (
    <figure>
      <figcaption className="mb-2 flex flex-wrap items-baseline gap-2"><span className="font-semibold text-chalk-50">{team.name}</span><span className="text-xs text-chalk-500">first {untilMinute} minutes, before their first substitution</span></figcaption>
      <StatsPitch label={`${team.name} passing network: ${edges.length} strong links between ${nodes.length} players`}>
        {edges.map((e) => { const a = pos.get(e.from), b = pos.get(e.to); if (!a || !b) return null
          return <line key={e.from + e.to} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke="#3ddc84" strokeOpacity={0.25 + 0.6 * (e.count / max)} strokeWidth={0.4 + 2.4 * (e.count / max)}><title>{`${e.from} ↔ ${e.to}: ${e.count} passes`}</title></line> })}
        {nodes.map((n) => (
          <g key={n.player}><circle cx={n.x} cy={n.y} r={2.2 + 2.4 * (n.passes / maxP)} fill="#0d1512" stroke="#f4f7f5" strokeWidth="0.5"><title>{`${n.player}: ${n.passes} completed passes`}</title></circle>
            <text x={Math.min(112, Math.max(8, n.x))} y={n.y > 68 ? n.y - 5 : n.y + 8} textAnchor="middle" fontSize="3.1" fill="#f4f7f5" stroke="#080d0b" strokeWidth="0.7" paintOrder="stroke">{short(n.player)}</text></g>))}
      </StatsPitch>
    </figure>
  )
}
