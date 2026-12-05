import type { Metadata } from 'next'
import GlossaryBrowser, { type GlossRow } from '@/components/GlossaryBrowser'
import { glossary, getGlossaryTerm } from '@/lib/content'

export const metadata: Metadata = { title: 'Football glossary', description: 'Every football term explained in plain language, with examples: offside, xG, gegenpressing, false nine and more.' }

export default function Glossary() {
  const rows: GlossRow[] = [...glossary].sort((a, b) => a.term.localeCompare(b.term)).map((g) => ({
    id: g.id, term: g.term, category: g.category, short: g.short_definition, long: g.long_explanation, example: g.example,
    related: g.related_terms.map(getGlossaryTerm).filter((t) => !!t).map((t) => ({ id: t!.id, term: t!.term })),
  }))
  const ld = { '@context': 'https://schema.org', '@type': 'DefinedTermSet', name: 'Pitchside football glossary', hasDefinedTerm: rows.map((r) => ({ '@type': 'DefinedTerm', name: r.term, description: r.short })) }
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />
      <p className="eyebrow">Glossary</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Football, in plain words</h1>
      <p className="mt-3 text-chalk-400">{rows.length} terms. Stuck on a word in a primer or a lesson? It links here.</p>
      <div className="mt-8"><GlossaryBrowser rows={rows} /></div>
    </div>
  )
}
