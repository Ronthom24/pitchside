import { describe, expect, it } from 'vitest'
import { predictionPoints, isLocked, validGoals, LEAGUE_CODE, cleanNickname } from '@/lib/predictions'

describe('predictions', () => {
  it('scores exact, outcome, and wrong', () => {
    expect(predictionPoints({ home: 2, away: 1 }, { home: 2, away: 1 })).toBe(3)
    expect(predictionPoints({ home: 1, away: 0 }, { home: 3, away: 1 })).toBe(1)
    expect(predictionPoints({ home: 1, away: 1 }, { home: 0, away: 0 })).toBe(1)
    expect(predictionPoints({ home: 2, away: 0 }, { home: 0, away: 2 })).toBe(0)
    expect(predictionPoints({ home: 0, away: 0 }, { home: 1, away: 0 })).toBe(0)
  })
  it('locks at kick-off, not before', () => {
    expect(isLocked('2026-12-05T15:00:00Z', new Date('2026-12-05T14:59:59Z'))).toBe(false)
    expect(isLocked('2026-12-05T15:00:00Z', new Date('2026-12-05T15:00:00Z'))).toBe(true)
  })
  it('validates inputs', () => {
    expect(validGoals(0)).toBe(true); expect(validGoals(21)).toBe(false); expect(validGoals(-1)).toBe(false); expect(validGoals(1.5)).toBe(false); expect(validGoals('2')).toBe(false)
    expect(LEAGUE_CODE.test('AB12CD')).toBe(true); expect(LEAGUE_CODE.test('abc')).toBe(false)
    expect(cleanNickname('  Ron   nie  ')).toBe('Ron nie')
  })
})
