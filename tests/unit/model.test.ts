import { describe, expect, it } from 'vitest'
import { emptyState, recordLesson, streakOf, toggleFollow, mergeStates, parseState, footballIq, isDone } from '@/lib/state/model'

const day = (s: string) => new Date(`${s}T12:00:00`)

describe('lesson progress', () => {
  it('completes on a passing quiz and awards xp once', () => {
    const a = recordLesson(emptyState(), 'offside', 3, 3, day('2026-12-01'))
    expect(a.passed).toBe(true); expect(a.firstTime).toBe(true)
    expect(isDone(a.state, 'offside')).toBe(true)
    const b = recordLesson(a.state, 'offside', 3, 3, day('2026-12-01'))
    expect(b.firstTime).toBe(false)
    expect(b.state.progress.offside.attempts).toBe(2)
  })
  it('does not complete below half marks, and keeps the best score', () => {
    const a = recordLesson(emptyState(), 'x', 0, 3, day('2026-12-01'))
    expect(a.passed).toBe(false); expect(isDone(a.state, 'x')).toBe(false)
    const b = recordLesson(a.state, 'x', 2, 3, day('2026-12-01'))
    expect(b.passed).toBe(true); expect(b.state.progress.x.bestScore).toBe(2)
  })
  it('a lesson with no quiz completes via mark-as-done', () => {
    expect(recordLesson(emptyState(), 'positions-overview', 0, 0, day('2026-12-01')).passed).toBe(true)
  })
})

describe('streaks', () => {
  const act = (...d: string[]) => Object.fromEntries(d.map((x) => [x, 10]))
  it('counts consecutive days ending today', () => {
    expect(streakOf(act('2026-12-03', '2026-12-04', '2026-12-05'), '2026-12-05')).toMatchObject({ current: 3, activeToday: true })
  })
  it('survives until the end of the next day', () => {
    expect(streakOf(act('2026-12-03', '2026-12-04'), '2026-12-05')).toMatchObject({ current: 2, activeToday: false })
  })
  it('breaks after a missed day and remembers the longest', () => {
    const s = streakOf(act('2026-11-01', '2026-11-02', '2026-11-03', '2026-12-05'), '2026-12-05')
    expect(s.current).toBe(1); expect(s.longest).toBe(3)
  })
  it('works across month and year ends', () => {
    expect(streakOf(act('2026-12-31', '2027-01-01'), '2027-01-01').current).toBe(2)
  })
  it('is zero with no activity', () => { expect(streakOf({}, '2026-12-05').current).toBe(0) })
})

describe('follows and merge', () => {
  it('toggles follows', () => {
    const a = toggleFollow(emptyState(), 'clubs', 'arsenal')
    expect(a.follows.clubs).toEqual(['arsenal'])
    expect(toggleFollow(a, 'clubs', 'arsenal').follows.clubs).toEqual([])
  })
  it('merging a guest into an account never loses progress', () => {
    const guest = recordLesson(toggleFollow(emptyState(), 'clubs', 'arsenal'), 'a', 2, 2, day('2026-12-01')).state
    const acct = recordLesson(toggleFollow(emptyState(), 'clubs', 'fc-goa'), 'b', 1, 1, day('2026-12-02')).state
    const m = mergeStates(guest, acct)
    expect(Object.keys(m.progress).sort()).toEqual(['a', 'b'])
    expect(m.follows.clubs.sort()).toEqual(['arsenal', 'fc-goa'])
    expect(mergeStates(m, m)).toEqual(m)
  })
  it('tolerates corrupt stored state', () => {
    expect(parseState('garbage')).toEqual(emptyState())
    expect(parseState({ progress: 5, follows: { clubs: 'x' } }).follows.clubs).toEqual([])
  })
})

describe('football iq', () => {
  const none = { newcomer: 0, fan: 0, student: 0, analyst: 0 }
  const all = { newcomer: 8, fan: 13, student: 10, analyst: 1 }
  it('is 0 for a newcomer and bounded by 1000', () => {
    expect(footballIq({ lessonsDone: none, lessonsTotal: all, avgQuiz: 0, dailySolved: 0, predictionPoints: 0, predictionsMade: 0 }).score).toBe(0)
    expect(footballIq({ lessonsDone: all, lessonsTotal: all, avgQuiz: 1, dailySolved: 99, predictionPoints: 999, predictionsMade: 99 }).score).toBe(1000)
  })
  it('grows with lessons', () => {
    const a = footballIq({ lessonsDone: { ...none, newcomer: 4 }, lessonsTotal: all, avgQuiz: 1, dailySolved: 0, predictionPoints: 0, predictionsMade: 0 })
    const b = footballIq({ lessonsDone: { ...none, newcomer: 8 }, lessonsTotal: all, avgQuiz: 1, dailySolved: 0, predictionPoints: 0, predictionsMade: 0 })
    expect(b.score).toBeGreaterThan(a.score)
  })
})
