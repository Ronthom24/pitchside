import { loadDataset } from './dataset'
import { TRACKS, type Track, type Lesson } from './schema'

export type * from './schema'
const data = loadDataset()
export const dataset = data

const by = <T extends { id: string }>(rows: T[]) => new Map(rows.map((r) => [r.id, r]))
const clubMap = by(data.clubs), playerMap = by(data.players), compMap = by(data.competitions)
const countryMap = by(data.countries), stadiumMap = by(data.stadiums), managerMap = by(data.managers)
const lessonMap = by(data.lessons), glossMap = by(data.glossary)

export const clubs = data.clubs
export const clubDirectory = data.clubDirectory
export const players = data.players
export const competitions = data.competitions
export const lessons = data.lessons
export const glossary = data.glossary
export const history = data.history
const listingMap = by(data.clubDirectory)
export const getListing = (id: string) => listingMap.get(id)
export const listingsByCountry = (countryId: string) => data.clubDirectory.filter((c) => c.country_id === countryId)
export const getClub = (id: string) => clubMap.get(id)
export const getPlayer = (id: string) => playerMap.get(id)
export const getCompetition = (id: string) => compMap.get(id)
export const getCountry = (id: string | null | undefined) => (id ? countryMap.get(id) : undefined)
export const getStadium = (id: string | null | undefined) => (id ? stadiumMap.get(id) : undefined)
export const getManager = (id: string | null | undefined) => (id ? managerMap.get(id) : undefined)
export const getLesson = (id: string) => lessonMap.get(id)
export const getGlossaryTerm = (id: string) => glossMap.get(id)
export const clubsInCompetition = (id: string) => data.clubs.filter((c) => c.current_competition_id === id)
export const playersOfClub = (clubId: string) => data.players.filter((p) => p.current_club_id === clubId)
export const rivalriesOfClub = (clubId: string) => data.rivalries.filter((r) => r.club_a_id === clubId || r.club_b_id === clubId)
export const honoursOfClub = (clubId: string) => data.honours.filter((h) => h.club_id === clubId)
export const timelineOfClub = (clubId: string) => data.clubTimeline.filter((t) => t.club_id === clubId).sort((a, b) => a.year - b.year)

export const TRACK_META: Record<Track, { label: string; tagline: string; season: 1 | 2 | 3 }> = {
  newcomer: { label: 'Newcomer', tagline: 'What is going on? The game, from zero.', season: 1 },
  fan: { label: 'Fan', tagline: 'The rules, and how the football world fits together.', season: 1 },
  student: { label: 'Student of the game', tagline: 'Why teams play the way they do: shape, pressing, positional play.', season: 2 },
  analyst: { label: 'Analyst', tagline: 'How the game is measured and run: data, scouting, finance.', season: 3 },
}
export const lessonsByTrack = (t: Track): Lesson[] => data.lessons.filter((l) => l.track === t)
export const allLessonsInOrder = (): Lesson[] => TRACKS.flatMap((t) => lessonsByTrack(t))
export function nextLesson(id: string): Lesson | undefined {
  const all = allLessonsInOrder()
  const i = all.findIndex((l) => l.id === id)
  return i >= 0 ? all[i + 1] : undefined
}
