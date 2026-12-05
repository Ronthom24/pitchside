import { describe, expect, it } from 'vitest'
import { loadDataset } from '@/lib/content/dataset'
import { asOfEnd, validateDataset, STALE_FAIL_DAYS } from '@/lib/content/validate'
import { Club } from '@/lib/content/schema'

describe('content dataset', () => {
  const d = loadDataset()
  it('has no validation errors today', () => {
    expect(validateDataset(d, new Date('2026-12-05')).filter((i) => i.level === 'error')).toEqual([])
  })
  it('rejects a record with no source', () => {
    const c = { ...d.clubs[0], source: '' }
    expect(Club.safeParse(c).success).toBe(false)
  })
  it('rejects a malformed as_of', () => {
    expect(Club.safeParse({ ...d.clubs[0], as_of: 'last week' }).success).toBe(false)
  })
  it('flags dangling references', () => {
    const bad = { ...d, players: [{ ...d.players[0], current_club_id: 'nonexistent-fc' }, ...d.players.slice(1)] }
    expect(validateDataset(bad, new Date('2026-12-05')).some((i) => i.message.includes('nonexistent-fc'))).toBe(true)
  })
  it('blocks stale volatile data', () => {
    const issues = validateDataset(d, new Date(Date.now() + 3 * 365 * 86_400_000))
    expect(issues.some((i) => i.level === 'error' && i.message.includes(String(STALE_FAIL_DAYS)))).toBe(true)
  })
  it('parses as_of formats', () => {
    expect(asOfEnd('2025-26').toISOString().slice(0, 10)).toBe('2026-06-30')
    expect(asOfEnd('2026-12').toISOString().slice(0, 10)).toBe('2026-12-31')
    expect(asOfEnd('2026-12-05').toISOString().slice(0, 10)).toBe('2026-12-05')
  })
  it('every lesson quiz answer is in range and every track has lessons', () => {
    for (const l of d.lessons) for (const q of l.quiz) expect(q.answer).toBeLessThan(q.options.length)
    for (const t of ['newcomer', 'fan', 'student', 'analyst']) expect(d.lessons.some((l) => l.track === t)).toBe(true)
  })
})
