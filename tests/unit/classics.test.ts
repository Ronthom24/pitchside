import { describe, expect, it } from 'vitest'
import { deriveClassic, type RawEvent } from '@/lib/classics/derive'
import { explainClassic } from '@/lib/classics/explain'
import { classics } from '@/lib/classics'

const ev = (index: number, team: string, type: string, extra: Partial<RawEvent> = {}): RawEvent => ({ index, period: 1, minute: index, type: { name: type }, team: { name: team }, ...extra })
const lineups = [{ team_name: 'A', lineup: ['p1', 'p2', 'p3'].map((n, i) => ({ player_name: n, jersey_number: i, positions: [{ start_reason: 'Starting XI' }] })) }, { team_name: 'B', lineup: [] }]
const meta = { match_id: 1, home_team: { home_team_name: 'A' }, away_team: { away_team_name: 'B' }, competition: { competition_name: 'Cup' }, season: { season_name: '2000' }, competition_stage: { name: 'Final' }, match_date: '2000-01-01', stadium: { name: 'S' } }
const shot = (index: number, team: string, outcome: string, xg: number, period = 1, type = 'Open Play') => ev(index, team, 'Shot', { period, player: { name: 'x' }, location: [100, 40], shot: { statsbomb_xg: xg, outcome: { name: outcome }, type: { name: type }, body_part: { name: 'Head' } } })
const pass = (index: number, from: string, to: string, done = true) => ev(index, 'A', 'Pass', { player: { name: from }, location: [50, 40], pass: { recipient: { name: to }, ...(done ? {} : { outcome: { name: 'Incomplete' } }) } })

describe('classic derivation', () => {
  it('counts goals and xG, excludes the penalty shootout', () => {
    const c = deriveClassic({ id: 't', title: 't', meta, lineups, events: [shot(1, 'A', 'Goal', 0.4), shot(2, 'A', 'Saved', 0.1), shot(3, 'B', 'Goal', 0.2), shot(4, 'A', 'Goal', 0.78, 5, 'Penalty'), shot(5, 'B', 'Goal', 0.78, 5, 'Penalty'), shot(6, 'B', 'Goal', 0.78, 5, 'Penalty')] })
    expect(c.teams[0].score).toBe(1); expect(c.teams[1].score).toBe(1); expect(c.teams[0].xg).toBeCloseTo(0.5)
    expect(c.shootout).toEqual({ home: 1, away: 2 })
  })
  it('counts an opposition own goal for the other team', () => {
    const c = deriveClassic({ id: 't', title: 't', meta, lineups, events: [ev(1, 'A', 'Own Goal For')] })
    expect(c.teams[0].score).toBe(1)
  })
  it('builds a passing network from completed starter-to-starter passes only, and only edges with 5+ passes', () => {
    const events = [...Array.from({ length: 5 }, (_, i) => pass(i, 'p1', 'p2')), pass(10, 'p1', 'p3', false), pass(11, 'p1', 'outsider'), pass(12, 'p2', 'p3')]
    const c = deriveClassic({ id: 't', title: 't', meta, lineups, events })
    expect(c.teams[0].network.edges).toEqual([{ from: 'p1', to: 'p2', count: 5 }])
    expect(c.teams[0].network.nodes.map((n) => n.player).sort()).toEqual(['p1', 'p2'])
  })
  it('stops the network at the first substitution', () => {
    const events = [...Array.from({ length: 5 }, (_, i) => pass(i, 'p1', 'p2')), ev(20, 'A', 'Substitution'), ...Array.from({ length: 9 }, (_, i) => pass(30 + i, 'p1', 'p3'))]
    const c = deriveClassic({ id: 't', title: 't', meta, lineups, events })
    expect(c.teams[0].network.edges.map((e) => e.to)).toEqual(['p2'])
  })
})

describe('stored classics', () => {
  it('match the official final scores', () => {
    const score = (id: string) => classics.find((c) => c.id === id)!.teams.map((t) => t.score)
    expect(score('2018-world-cup-final')).toEqual([4, 2]); expect(score('2022-world-cup-final')).toEqual([3, 3]); expect(score('euro-2024-final')).toEqual([2, 1])
    expect(classics.find((c) => c.id === '2022-world-cup-final')!.shootout).toEqual({ home: 4, away: 2 })
  })
  it('are labelled historic, credited and licensed', () => {
    for (const c of classics) { expect(c.as_of).toBe('historic'); expect(c.source).toContain('StatsBomb'); expect(c.licence).toContain('StatsBomb') }
  })
  it('explanations only state things supported by the data', () => {
    for (const c of classics) { const e = explainClassic(c); expect(e.points.length).toBeGreaterThan(3); expect(e.headline.length).toBeGreaterThan(10) }
  })
})

import { onThisDay } from '@/lib/onThisDay'
describe('on this day', () => {
  const ev = [{ id: 'a', year: 1900, month: 5, day: 21, title: 'A', summary: '' }, { id: 'b', year: 2000, month: 5, day: 21, title: 'B', summary: '' }, { id: 'c', year: 1950, month: 11, day: 30, title: 'C', summary: '' }]
  it('lists the date oldest first', () => { expect(onThisDay(ev, 5, 21).today.map((e) => e.id)).toEqual(['a', 'b']) })
  it('falls back to the next dated events, wrapping the year', () => {
    expect(onThisDay(ev, 6, 1).next.map((e) => e.id)[0]).toBe('c'); expect(onThisDay(ev, 12, 15).next.map((e) => e.id)[0]).toBe('a')
  })
})
