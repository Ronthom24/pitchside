import { describe, it, expect } from 'vitest'
import { deriveStatus } from '../../src/lib/players/status'

const base = { birth: '1995-03-01', death: null, workEnd: null, clubs: [], year: 2026 }
const s = (club: string, from: number | null, to: number | null) => ({ club, wd: 'Q1', from, to })

describe('deriveStatus', () => {
  it('deceased wins over everything', () => expect(deriveStatus({ ...base, death: '2020-01-01', clubs: [s('A', 2015, null)] }).status).toBe('deceased'))
  it('work period end means retired', () => expect(deriveStatus({ ...base, workEnd: 2022 }).status).toBe('retired'))
  it('recent open statement is active and names the club', () => {
    const r = deriveStatus({ ...base, clubs: [s('Old', 2012, 2020), s('New', 2023, null)] })
    expect(r.status).toBe('active'); expect(r.current?.club).toBe('New')
  })
  it('old open statement is not assumed active', () => expect(deriveStatus({ ...base, clubs: [s('A', 2010, null)] }).status).toBe('unconfirmed'))
  it('41+ with a club statement opened in the last 4 years stays active', () => expect(deriveStatus({ ...base, birth: '1985-02-05', clubs: [s("A", 2023, null)] }).status).toBe('active'))
  it('open statement for someone 41+ is inferred retired', () => expect(deriveStatus({ ...base, birth: '1980-01-01', clubs: [s('A', 2010, null)] }).status).toBe('retired'))
  it('long-ended career is inferred retired, recent end is unconfirmed', () => {
    expect(deriveStatus({ ...base, clubs: [s('A', 2005, 2012)] }).status).toBe('retired')
    expect(deriveStatus({ ...base, clubs: [s('A', 2020, 2025)] }).status).toBe('unconfirmed')
  })
  it('always explains itself', () => expect(deriveStatus(base).basis.length).toBeGreaterThan(5))
})
