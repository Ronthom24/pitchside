 
export interface RawEvent { index: number; period: number; minute: number; type: { name: string }; team: { name: string }; player?: { name: string }; location?: [number, number]; shot?: any; pass?: any; play_pattern?: { name: string } }
export interface RawLineup { team_name: string; lineup: { player_name: string; jersey_number: number; positions: { start_reason: string }[] }[] }

export interface ShotRec { minute: number; period: number; player: string; x: number; y: number; xg: number; outcome: string; goal: boolean; type: string; bodyPart: string }
export interface Node { player: string; x: number; y: number; passes: number }
export interface Edge { from: string; to: string; count: number }
export interface TeamRec { name: string; side: 'home' | 'away'; score: number; xg: number; shots: ShotRec[]; passes: { completed: number; attempted: number }; network: { untilMinute: number; nodes: Node[]; edges: Edge[] }; ownGoalsFor: number }
export interface Classic {
  id: string; title: string; statsbombMatchId: number; competition: string; season: string; stage: string; date: string
  stadium: string | null; shootout: { home: number; away: number } | null; teams: [TeamRec, TeamRec]
  source: string; as_of: 'historic'; licence: string
}

export const LICENCE_NOTE = 'StatsBomb Open Data. Credit StatsBomb when publishing; see content/classics/LICENSE.statsbomb.md'
const r2 = (n: number) => Math.round(n * 100) / 100

export function deriveClassic(a: { id: string; title: string; meta: any; events: RawEvent[]; lineups: RawLineup[] }): Classic {
  const { meta, events, lineups } = a
  const home = meta.home_team.home_team_name as string, away = meta.away_team.away_team_name as string
  const mk = (name: string, side: 'home' | 'away'): TeamRec => {
    const mine = events.filter((e) => e.team.name === name)
    // Shots in normal and extra time only (period 5 is the penalty shootout).
    const shots = mine.filter((e) => e.type.name === 'Shot' && e.period < 5 && e.location && e.shot).map((e): ShotRec => ({
      minute: e.minute, period: e.period, player: e.player?.name ?? '?', x: r2(e.location![0]), y: r2(e.location![1]), xg: r2(e.shot.statsbomb_xg ?? 0),
      outcome: e.shot.outcome?.name ?? '?', goal: e.shot.outcome?.name === 'Goal', type: e.shot.type?.name ?? '?', bodyPart: e.shot.body_part?.name ?? '?',
    }))
    const ownGoalsFor = events.filter((e) => e.type.name === 'Own Goal For' && e.team.name === name).length
    const goals = shots.filter((s) => s.goal).length + ownGoalsFor
    const passes = mine.filter((e) => e.type.name === 'Pass')
    const completed = passes.filter((e) => !e.pass?.outcome).length
    // Passing network: starters only, up to the team's first substitution, so every node is on the pitch the whole time.
    const lu = lineups.find((l) => l.team_name === name)
    const starters = new Set((lu?.lineup ?? []).filter((p) => p.positions[0]?.start_reason === 'Starting XI').map((p) => p.player_name))
    const firstSub = mine.find((e) => e.type.name === 'Substitution')
    const cut = firstSub ? firstSub.index : Infinity
    const netPasses = passes.filter((e) => e.index < cut && !e.pass?.outcome && e.player && e.pass?.recipient && starters.has(e.player.name) && starters.has(e.pass.recipient.name) && e.location)
    const acc = new Map<string, { sx: number; sy: number; n: number }>(), edges = new Map<string, number>()
    for (const e of netPasses) {
      const k = e.player!.name, v = acc.get(k) ?? { sx: 0, sy: 0, n: 0 }
      v.sx += e.location![0]; v.sy += e.location![1]; v.n++; acc.set(k, v)
      const ek = `${k}|${e.pass.recipient.name}`; edges.set(ek, (edges.get(ek) ?? 0) + 1)
    }
    // undirected edges (A->B plus B->A), keep the meaningful ones
    const und = new Map<string, number>()
    for (const [k, n] of edges) { const [x, y] = k.split('|'); const u = [x, y].sort().join('|'); und.set(u, (und.get(u) ?? 0) + n) }
    return {
      name, side, score: goals, xg: r2(shots.reduce((s, x) => s + x.xg, 0)), shots, passes: { completed, attempted: passes.length }, ownGoalsFor,
      network: {
        untilMinute: firstSub ? firstSub.minute : 90,
        nodes: [...acc].map(([player, v]) => ({ player, x: r2(v.sx / v.n), y: r2(v.sy / v.n), passes: v.n })),
        edges: [...und].filter(([, n]) => n >= 5).map(([k, count]) => { const [from, to] = k.split('|'); return { from, to, count } }).sort((p, q) => q.count - p.count),
      },
    }
  }
  const h = mk(home, 'home'), w = mk(away, 'away')
  const so = events.filter((e) => e.type.name === 'Shot' && e.period === 5)
  const shootout = so.length ? { home: so.filter((e) => e.team.name === home && e.shot?.outcome?.name === 'Goal').length, away: so.filter((e) => e.team.name === away && e.shot?.outcome?.name === 'Goal').length } : null
  return {
    id: a.id, title: a.title, statsbombMatchId: meta.match_id, competition: meta.competition.competition_name, season: meta.season.season_name,
    stage: meta.competition_stage.name, date: meta.match_date, stadium: meta.stadium?.name ?? null, shootout, teams: [h, w],
    source: 'StatsBomb Open Data', as_of: 'historic', licence: LICENCE_NOTE,
  }
}
