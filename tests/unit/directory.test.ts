import { describe, it, expect } from 'vitest'
import { loadDataset } from '../../src/lib/content/dataset'
import { validateDataset } from '../../src/lib/content/validate'

describe('club directory (Wikidata)', () => {
  const d = loadDataset()
  it('has no validation errors', () => {
    expect(validateDataset(d).filter((i) => i.level === 'error')).toEqual([])
  })
  it('never invents facts: every entry has a Wikidata id, source and date', () => {
    for (const c of d.clubDirectory) {
      expect(c.wikidata).toMatch(/^Q\d+$/)
      expect(c.source).toMatch(/Wikidata/)
      expect(c.as_of).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })
  it('does not duplicate curated clubs', () => {
    const names = new Set(d.clubs.map((c) => `${c.country_id}/${c.name.toLowerCase()}`))
    expect(d.clubDirectory.filter((c) => names.has(`${c.country_id}/${c.name.toLowerCase()}`))).toEqual([])
  })
  it('covers India and the big European leagues', () => {
    const by = (id: string) => d.clubDirectory.filter((c) => c.country_id === id).length + d.clubs.filter((c) => c.country_id === id).length
    for (const id of ['india', 'england', 'spain', 'italy', 'germany', 'france']) expect(by(id), id).toBeGreaterThan(40)
  })
})
