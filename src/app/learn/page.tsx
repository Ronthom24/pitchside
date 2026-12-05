import type { Metadata } from 'next'
import LearnPath, { type PathTrack } from '@/components/LearnPath'
import { TRACKS } from '@/lib/content/schema'
import { TRACK_META, lessonsByTrack } from '@/lib/content'

export const metadata: Metadata = { title: 'The learning path', description: 'Football from zero: basics, rules, tactics and analysis in four levels, with quizzes and progress.' }

export default function Learn() {
  const tracks: PathTrack[] = TRACKS.map((t) => ({
    track: t, ...TRACK_META[t],
    lessons: lessonsByTrack(t).map((l) => ({ id: l.id, title: l.title, summary: l.summary })),
  }))
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Learn</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Football, from zero to analyst</h1>
      <p className="mt-3 max-w-2xl text-chalk-400">Season 1 (Newcomer and Fan) gets you following any match with confidence. Seasons 2 and 3 are for when you want to know why.</p>
      <div className="mt-10"><LearnPath tracks={tracks} /></div>
    </div>
  )
}
