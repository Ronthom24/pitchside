import { describe, expect, it } from 'vitest'
import { matchClubs, trackFromAnswer } from '@/lib/onboarding'
import { clubs } from '@/lib/content'

describe('club matching', () => {
  it('only returns ISL clubs when ISL is chosen', () => {
    const r = matchClubs(['isl'], clubs, 10)
    expect(r.length).toBeGreaterThan(0)
    for (const m of r) expect(m.club.identity_tags).toContain('isl')
  })
  it('explains every match with the tags that matched', () => {
    for (const m of matchClubs(['attacking', 'historic', 'premier-league'], clubs)) {
      expect(m.matched.length).toBe(m.score)
      for (const t of m.matched) expect(m.club.identity_tags).toContain(t)
    }
  })
  it('is deterministic and ordered by score', () => {
    const a = matchClubs(['attacking', 'trophy-laden'], clubs, 8), b = matchClubs(['attacking', 'trophy-laden'], clubs, 8)
    expect(a.map((m) => m.club.id)).toEqual(b.map((m) => m.club.id))
    for (let i = 1; i < a.length; i++) expect(a[i - 1].score).toBeGreaterThanOrEqual(a[i].score)
  })
  it('never returns a club that matched nothing when tags were chosen', () => {
    for (const m of matchClubs(['underdog-spirit'], clubs, 50)) expect(m.score).toBeGreaterThan(0)
  })
  it('maps the experience answer to a track', () => {
    expect(trackFromAnswer('student')).toBe('student'); expect(trackFromAnswer('???')).toBe('newcomer')
  })
})
