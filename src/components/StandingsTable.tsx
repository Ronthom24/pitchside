import type { StandingRow } from '@/lib/football/types'
import { RULES } from '@/lib/football/standings'

export default function StandingsTable({ rows, code }: { rows: StandingRow[]; code: string }) {
  const rules = RULES[code], n = rows.length
  const tone = (p: number) => !rules ? '' : p === 1 ? 'border-l-gold-400' : p <= rules.europe ? 'border-l-grass-400' : p > n - rules.relegation ? 'border-l-red-card' : 'border-l-transparent'
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[30rem] text-sm">
        <caption className="sr-only">League table</caption>
        <thead><tr className="text-left text-xs uppercase tracking-wider text-chalk-500"><th className="py-2 pl-3">#</th><th>Team</th><th className="text-right">P</th><th className="text-right">W</th><th className="text-right">D</th><th className="text-right">L</th><th className="text-right">GD</th><th className="pr-3 text-right">Pts</th></tr></thead>
        <tbody>{rows.map((r) => (
          <tr key={r.team} className={`border-l-4 border-t border-t-white/[0.06] ${tone(r.position)}`}><td className="py-2 pl-3 text-chalk-400">{r.position}</td><td className="font-medium text-chalk-50">{r.team}</td><td className="text-right">{r.played}</td><td className="text-right">{r.won}</td><td className="text-right">{r.draw}</td><td className="text-right">{r.lost}</td><td className="text-right">{r.gd > 0 ? '+' : ''}{r.gd}</td><td className="pr-3 text-right font-semibold text-chalk-50">{r.points}</td></tr>))}</tbody>
      </table>
      {rules && <p className="mt-3 text-xs text-chalk-500"><span className="text-gold-400">■</span> leader · <span className="text-grass-400 underline underline-offset-2">■</span> top {rules.europe}, typically Champions League · <span className="text-red-card">■</span> bottom {rules.relegation}, relegated. Qualification places can vary with cup results.</p>}
    </div>
  )
}
