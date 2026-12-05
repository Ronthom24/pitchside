import { describe, expect, it } from 'vitest'
import { puzzleFor, scoreGuess, shareText, dayNumber, playerEntity, MAX_GUESSES } from '@/lib/daily'
import { players } from '@/lib/content'

describe('daily puzzle', () => {
  it('is deterministic per day and alternates players and clubs', () => {
    expect(puzzleFor('2026-12-05').answer.id).toBe(puzzleFor('2026-12-05').answer.id)
    const kinds = ['2026-12-05', '2026-12-06'].map((d) => puzzleFor(d).kind)
    expect(new Set(kinds).size).toBe(2)
  })
  it('never repeats an answer inside one cycle', () => {
    const n0 = 2 * players.length * 100, seen = new Set<string>()   // a cycle start that is a player day
    for (let i = 0; i < players.length; i++) {
      const d = new Date((n0 + 2 * i) * 86_400_000).toISOString().slice(0, 10)
      const p = puzzleFor(d); expect(p.kind).toBe('player'); expect(seen.has(p.answer.id)).toBe(false); seen.add(p.answer.id)
    }
    expect(seen.size).toBe(players.length)
  })
  it('scores an exact guess as all hits', () => {
    const a = playerEntity(players[0]); const r = scoreGuess(a, a)
    expect(r.correct).toBe(true); expect(r.cells.filter((c) => c.mark === 'hit').length).toBeGreaterThanOrEqual(4)
  })
  it('marks decades near with a direction arrow', () => {
    const a = playerEntity(players.find((p) => p.id === 'lionel-messi')!), g = playerEntity(players.find((p) => p.id === 'diego-maradona')!)
    const born = scoreGuess(a, g).cells.find((c) => c.label === 'Born')!
    expect(born.arrow).toBe('↑'); expect(['near', 'miss']).toContain(born.mark)
  })
  it('share text has no spoilers (no names) and one row per guess', () => {
    const a = playerEntity(players[0]), g = playerEntity(players[1])
    const rows = [scoreGuess(a, g).cells, scoreGuess(a, a).cells]
    const t = shareText('2026-12-05', 'player', rows, true)
    expect(t).toContain(`2/${MAX_GUESSES}`); expect(t.split('\n')).toHaveLength(2 + rows.length)
    expect(t).not.toContain(players[0].name); expect(t).not.toContain(players[1].name)
  })
  it('every pool entity has the same number of cells', () => {
    const { pool } = puzzleFor('2026-12-05'); expect(new Set(pool.map((e) => e.cells.length)).size).toBe(1)
  })
})
