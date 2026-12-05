import StatsPitch from './StatsPitch'
import type { Classic } from '@/lib/classics/derive'

/** Both teams' shots on one landscape pitch: home attacks right, away attacks left (mirrored). Size = xG, gold = goal. */
export default function ShotMap({ c }: { c: Classic }) {
  const [home, away] = c.teams
  return (
    <figure>
      <StatsPitch label={`Shot map: ${home.name} ${home.shots.length} shots, ${away.name} ${away.shots.length} shots`}>
        {[home, away].flatMap((t, ti) => t.shots.map((s, i) => {
          const x = ti === 0 ? s.x : 120 - s.x, y = ti === 0 ? s.y : 80 - s.y, r = 1 + Math.sqrt(s.xg) * 4.2
          return (
            <circle key={`${ti}-${i}`} cx={x} cy={y} r={r} fill={s.goal ? '#f5c451' : ti === 0 ? '#3ddc84' : '#7ab8ff'} fillOpacity={s.goal ? 0.95 : 0.45} stroke={s.goal ? '#fff' : ti === 0 ? '#3ddc84' : '#7ab8ff'} strokeWidth="0.4">
              <title>{`${s.player} ${s.minute}' · ${s.type} · ${s.bodyPart} · xG ${s.xg.toFixed(2)} · ${s.outcome}`}</title>
            </circle>
          )
        }))}
      </StatsPitch>
      <figcaption className="mt-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-chalk-400">
        <span><span className="text-grass-400 underline underline-offset-2">●</span> {home.name} (attacking right)</span><span><span className="text-[#7ab8ff]">●</span> {away.name} (attacking left)</span>
        <span><span className="text-gold-400">●</span> goal</span><span>Bigger circle = better chance (higher xG)</span>
      </figcaption>
    </figure>
  )
}
