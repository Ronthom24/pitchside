import { addDays, dayKey } from '../dates'
import type { Track } from '../content/schema'

export interface LessonProgress { completedAt: string; bestScore: number; total: number; attempts: number }
export interface Onboarding { answers: string[]; track: Track; completedAt: string; shortlist: string[] }
export interface DailyResult { guesses: string[]; solved: boolean }

export interface UserState {
  v: 2
  onboarding: Onboarding | null
  progress: Record<string, LessonProgress>
  /** lessons opened but not necessarily finished: powers "continue where you left off" */
  lastLesson: string | null
  follows: { clubs: string[]; players: string[] }
  /** day -> xp earned that day. Streaks are derived from this, never stored. */
  activity: Record<string, number>
  daily: Record<string, DailyResult>
}

export const emptyState = (): UserState => ({
  v: 2, onboarding: null, progress: {}, lastLesson: null, follows: { clubs: [], players: [] }, activity: {}, daily: {},
})

export const XP_LESSON = 20
export const XP_PER_CORRECT = 5
export const XP_DAILY_SOLVE = 15
export const PASS_FRACTION = 0.5

export function addXp(s: UserState, xp: number, now: Date): UserState {
  const k = dayKey(now)
  return { ...s, activity: { ...s.activity, [k]: (s.activity[k] ?? 0) + xp } }
}

/** Record a finished quiz (or a plain "mark as done" when total is 0). Returns the new state and whether it completed. */
export function recordLesson(s: UserState, lessonId: string, score: number, total: number, now: Date): { state: UserState; passed: boolean; firstTime: boolean } {
  const prev = s.progress[lessonId]
  const passed = total === 0 || score / total >= PASS_FRACTION
  const best = Math.max(prev?.bestScore ?? 0, score)
  const next: LessonProgress = {
    completedAt: passed ? (prev?.completedAt ?? now.toISOString()) : (prev?.completedAt ?? ''),
    bestScore: best, total: total || prev?.total || 0, attempts: (prev?.attempts ?? 0) + 1,
  }
  const firstTime = passed && !prev?.completedAt
  let state: UserState = { ...s, progress: { ...s.progress, [lessonId]: next }, lastLesson: lessonId }
  state = addXp(state, score * XP_PER_CORRECT + (firstTime ? XP_LESSON : 0), now)
  return { state, passed, firstTime }
}

export const isDone = (s: UserState, lessonId: string) => !!s.progress[lessonId]?.completedAt
export const openLesson = (s: UserState, lessonId: string): UserState => (s.lastLesson === lessonId ? s : { ...s, lastLesson: lessonId })

export function toggleFollow(s: UserState, kind: 'clubs' | 'players', id: string): UserState {
  const has = s.follows[kind].includes(id)
  return { ...s, follows: { ...s.follows, [kind]: has ? s.follows[kind].filter((x) => x !== id) : [...s.follows[kind], id] } }
}

export function completeOnboarding(s: UserState, o: Onboarding): UserState { return { ...s, onboarding: o, follows: s.follows } }

/** Consecutive days with any activity, counting back from today. A streak survives until the end of the next day. */
export function streakOf(activity: Record<string, number>, today: string): { current: number; longest: number; activeToday: boolean } {
  const has = (k: string) => (activity[k] ?? 0) > 0
  const activeToday = has(today)
  let cur = 0
  let k = activeToday ? today : addDays(today, -1)
  while (has(k)) { cur++; k = addDays(k, -1) }
  const days = Object.keys(activity).filter(has).sort()
  let longest = 0, run = 0, prev = ''
  for (const d of days) { run = prev && addDays(prev, 1) === d ? run + 1 : 1; longest = Math.max(longest, run); prev = d }
  return { current: cur, longest: Math.max(longest, cur), activeToday }
}

export const totalXp = (s: UserState) => Object.values(s.activity).reduce((a, b) => a + b, 0)

/** Conflict-free merge used when a guest signs in: never lose progress from either side. */
export function mergeStates(a: UserState, b: UserState): UserState {
  const progress: Record<string, LessonProgress> = { ...a.progress }
  for (const [id, p] of Object.entries(b.progress)) {
    const q = progress[id]
    progress[id] = !q ? p : {
      completedAt: [q.completedAt, p.completedAt].filter(Boolean).sort()[0] ?? '',
      bestScore: Math.max(q.bestScore, p.bestScore), total: Math.max(q.total, p.total), attempts: Math.max(q.attempts, p.attempts),
    }
  }
  const activity: Record<string, number> = { ...a.activity }
  for (const [d, xp] of Object.entries(b.activity)) activity[d] = Math.max(activity[d] ?? 0, xp)
  const daily: Record<string, DailyResult> = { ...a.daily }
  for (const [d, r] of Object.entries(b.daily)) {
    const q = daily[d]
    daily[d] = !q ? r : { solved: q.solved || r.solved, guesses: r.guesses.length > q.guesses.length ? r.guesses : q.guesses }
  }
  const union = (x: string[], y: string[]) => [...new Set([...x, ...y])]
  return {
    v: 2,
    onboarding: [a.onboarding, b.onboarding].filter((o): o is Onboarding => !!o).sort((x, y) => y.completedAt.localeCompare(x.completedAt))[0] ?? null,
    progress, activity, daily,
    lastLesson: a.lastLesson ?? b.lastLesson,
    follows: { clubs: union(a.follows.clubs, b.follows.clubs), players: union(a.follows.players, b.follows.players) },
  }
}

/** Tolerant parse of stored JSON: unknown/old shapes degrade to an empty state instead of crashing the app. */
export function parseState(raw: unknown): UserState {
  if (!raw || typeof raw !== 'object') return emptyState()
  const r = raw as Partial<UserState>
  const base = emptyState()
  return {
    v: 2,
    onboarding: r.onboarding ?? null,
    progress: r.progress && typeof r.progress === 'object' ? r.progress : base.progress,
    lastLesson: typeof r.lastLesson === 'string' ? r.lastLesson : null,
    follows: { clubs: Array.isArray(r.follows?.clubs) ? r.follows!.clubs : [], players: Array.isArray(r.follows?.players) ? r.follows!.players : [] },
    activity: r.activity && typeof r.activity === 'object' ? r.activity : base.activity,
    daily: r.daily && typeof r.daily === 'object' ? r.daily : base.daily,
  }
}

/** Football IQ (0-1000). Transparent: the formula is shown on /me. */
export interface IqInput { lessonsDone: Record<Track, number>; lessonsTotal: Record<Track, number>; avgQuiz: number; dailySolved: number; predictionPoints: number; predictionsMade: number }
export const IQ_WEIGHTS = { lessons: 600, quiz: 150, daily: 100, predictions: 150 } as const
export function footballIq(i: IqInput): { score: number; parts: Record<'lessons' | 'quiz' | 'daily' | 'predictions', number> } {
  const trackW: Record<Track, number> = { newcomer: 1, fan: 1.25, student: 1.5, analyst: 2 }
  let num = 0, den = 0
  for (const t of Object.keys(trackW) as Track[]) { num += trackW[t] * (i.lessonsDone[t] ?? 0); den += trackW[t] * (i.lessonsTotal[t] ?? 0) }
  const lessons = den ? (num / den) * IQ_WEIGHTS.lessons : 0
  const quiz = Math.min(1, Math.max(0, i.avgQuiz)) * IQ_WEIGHTS.quiz * (den && num ? Math.min(1, num / (den * 0.25)) : 0)
  const daily = Math.min(1, i.dailySolved / 30) * IQ_WEIGHTS.daily
  // up to 3 points per prediction (exact score); need 10+ predictions for the full weight
  const perPred = i.predictionsMade ? i.predictionPoints / (3 * i.predictionsMade) : 0
  const predictions = Math.min(1, perPred) * Math.min(1, i.predictionsMade / 10) * IQ_WEIGHTS.predictions
  const parts = { lessons: Math.round(lessons), quiz: Math.round(quiz), daily: Math.round(daily), predictions: Math.round(predictions) }
  return { score: parts.lessons + parts.quiz + parts.daily + parts.predictions, parts }
}
