/** Pitch in StatsBomb coordinates: 120 x 80, the team in focus attacks left to right. Server-rendered SVG. */
export default function StatsPitch({ children, label }: { children?: React.ReactNode; label: string }) {
  const line = 'rgba(255,255,255,0.3)'
  return (
    <svg viewBox="-2 -2 124 84" className="on-dark w-full rounded-2xl ring-1 ring-white/30" role="img" aria-label={label}>
      <rect x="-2" y="-2" width="124" height="84" fill="#0f2018" />
      {Array.from({ length: 12 }).map((_, i) => <rect key={i} x={i * 10} y="0" width="10" height="80" fill={i % 2 ? '#0f2018' : '#122619'} />)}
      <g stroke={line} strokeWidth="0.35" fill="none">
        <rect x="0" y="0" width="120" height="80" /><line x1="60" y1="0" x2="60" y2="80" /><circle cx="60" cy="40" r="10" />
        <rect x="0" y="18" width="18" height="44" /><rect x="0" y="30" width="6" height="20" />
        <rect x="102" y="18" width="18" height="44" /><rect x="114" y="30" width="6" height="20" />
      </g>
      {children}
    </svg>
  )
}
