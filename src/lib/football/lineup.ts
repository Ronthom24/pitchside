export interface Spot { x: number; y: number; row: 'GK' | 'DEF' | 'MID' | 'ATT' }

/**
 * Turn "4-2-3-1" into 11 pitch spots. x = across (0 = left flank), y = up the pitch (0 = own goal), matching FormationPitch.
 * Returns null for anything that is not a valid 10-outfield-player shape, so the caller can fall back honestly.
 */
export function formationLayout(formation: string | null | undefined): Spot[] | null {
  if (!formation) return null
  const rows = formation.split('-').map(Number)
  if (rows.length < 2 || rows.length > 5 || rows.some((n) => !Number.isInteger(n) || n < 1 || n > 6) || rows.reduce((a, b) => a + b, 0) !== 10) return null
  const spots: Spot[] = [{ x: 0.5, y: 0.05, row: 'GK' }]
  rows.forEach((n, ri) => {
    const y = 0.05 + ((ri + 1) / (rows.length + 0.35)) * 0.88
    const kind: Spot['row'] = ri === 0 ? 'DEF' : ri === rows.length - 1 ? 'ATT' : 'MID'
    for (let i = 0; i < n; i++) spots.push({ x: n === 1 ? 0.5 : 0.14 + (i / (n - 1)) * 0.72, y, row: kind })
  })
  return spots
}

export const ROW_ROLE: Record<Spot['row'], { label: string; text: string }> = {
  GK: { label: 'Goalkeeper', text: 'Stops shots, commands the box and starts attacks with their feet.' },
  DEF: { label: 'Defence', text: 'Stops attacks and, in possession, starts the build-up. Full-backs also supply width.' },
  MID: { label: 'Midfield', text: 'Links defence to attack: wins the ball back, circulates it and finds the gaps.' },
  ATT: { label: 'Attack', text: 'Creates and finishes chances, and leads the press when the team does not have the ball.' },
}
