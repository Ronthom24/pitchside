import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import Prose from '@/components/Prose'
import Quiz from '@/components/Quiz'
import LessonTracker from '@/components/LessonTracker'
import LessonInteractive from '@/components/LessonInteractive'
import TacticDiagram from '@/components/TacticDiagram'
import { lessons, getLesson, getGlossaryTerm, nextLesson, TRACK_META, allLessonsInOrder } from '@/lib/content'
import { LESSON_DIAGRAMS } from '@/content/lessonDiagrams'
import { SITE_URL } from '@/lib/site'

export const dynamicParams = false
export function generateStaticParams() { return lessons.map((l) => ({ lesson: l.id })) }

export async function generateMetadata({ params }: { params: Promise<{ lesson: string }> }): Promise<Metadata> {
  const l = getLesson((await params).lesson)
  if (!l) return {}
  return { title: l.title, description: l.summary, alternates: { canonical: `/learn/${l.id}` }, openGraph: { title: l.title, description: l.summary, type: 'article' } }
}

export default async function LessonPage({ params }: { params: Promise<{ lesson: string }> }) {
  const lesson = getLesson((await params).lesson)
  if (!lesson) notFound()
  const all = allLessonsInOrder()
  const idx = all.findIndex((l) => l.id === lesson.id)
  const prev = all[idx - 1], next = nextLesson(lesson.id)
  const terms = lesson.related_glossary_ids.map(getGlossaryTerm).filter((t) => !!t)
  const diagrams = LESSON_DIAGRAMS[lesson.id] ?? []
  const minutes = Math.max(1, Math.round(lesson.body_markdown.split(/\s+/).length / 200))
  const meta = TRACK_META[lesson.track]
  const ld = {
    '@context': 'https://schema.org', '@type': 'LearningResource', name: lesson.title, description: lesson.summary,
    educationalLevel: meta.label, learningResourceType: 'lesson', inLanguage: 'en', url: `${SITE_URL}/learn/${lesson.id}`,
    isPartOf: { '@type': 'Course', name: 'Pitchside: football, explained' },
  }
  return (
    <article className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <LessonTracker id={lesson.id} />
      <nav aria-label="Breadcrumb" className="text-sm text-chalk-400"><Link href="/learn" className="hover:text-chalk-50">Learn</Link> / <span>{meta.label}</span></nav>
      <p className="eyebrow mt-4">Season {meta.season} · {meta.label} · {minutes} min read</p>
      <h1 className="mt-2 font-display text-4xl font-semibold leading-tight text-chalk-50 sm:text-5xl">{lesson.title}</h1>
      <p className="mt-3 text-xl text-chalk-300">{lesson.summary}</p>
      <div className="mt-8"><Prose>{lesson.body_markdown}</Prose></div>

      {lesson.interactive_component && (
        <section className="mt-10" aria-labelledby="try"><h2 id="try" className="mb-4 font-display text-2xl font-semibold text-chalk-50">Try it yourself</h2><LessonInteractive kind={lesson.interactive_component} /></section>
      )}
      {diagrams.length > 0 && (
        <section className="mt-10" aria-labelledby="see"><h2 id="see" className="mb-4 font-display text-2xl font-semibold text-chalk-50">See it happen</h2>
          <div className="space-y-6">{diagrams.map((d) => <TacticDiagram key={d} id={d} />)}</div></section>
      )}
      {terms.length > 0 && (
        <section className="mt-10"><h2 className="eyebrow mb-3">Terms in this lesson</h2>
          <div className="flex flex-wrap gap-2">{terms.map((t) => <Link key={t!.id} href={`/glossary#${t!.id}`} className="chip hover:border-grass-500/50">{t!.term}</Link>)}</div></section>
      )}
      <Quiz lessonId={lesson.id} questions={lesson.quiz} next={next ? { id: next.id, title: next.title } : undefined} />
      <nav aria-label="Lesson navigation" className="mt-10 flex justify-between gap-4 text-sm">
        {prev ? <Link href={`/learn/${prev.id}`} className="text-chalk-400 hover:text-chalk-50">← {prev.title}</Link> : <span />}
        {next ? <Link href={`/learn/${next.id}`} className="text-right text-chalk-400 hover:text-chalk-50">{next.title} →</Link> : <span />}
      </nav>
      <p className="mt-8 text-xs text-chalk-500">Source: {lesson.source} · as of {lesson.as_of}</p>
    </article>
  )
}
