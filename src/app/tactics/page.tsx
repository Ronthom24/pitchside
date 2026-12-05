import type { Metadata } from 'next'
import Link from 'next/link'
import TacticDiagram from '@/components/TacticDiagram'
import { TACTICS } from '@/content/tactics'

export const metadata: Metadata = { title: 'Tactics, animated', description: 'Pressing, build-up, transitions and more as short animations that end in a goal.' }
const CATS = ['Pressing', 'Possession', 'Structure', 'Transition'] as const

export default function Tactics() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="eyebrow">Tactics</p>
      <h1 className="mt-2 font-display text-4xl font-semibold text-chalk-50">Ideas you can watch</h1>
      <p className="mt-3 text-chalk-400">Each diagram is a few key moments animated on a landscape pitch. Every one ends in a goal.</p>
      {CATS.map((cat) => (
        <section key={cat} className="mt-12" aria-labelledby={cat}>
          <h2 id={cat} className="eyebrow">{cat}</h2>
          <div className="mt-4 space-y-10">
            {TACTICS.filter((t) => t.category === cat).map((t) => (
              <div key={t.id} id={t.id} className="scroll-mt-20">
                <h3 className="font-display text-2xl font-semibold text-chalk-50">{t.name}</h3>
                <p className="mt-1 text-chalk-200">{t.short}</p>
                <p className="mt-2 text-sm leading-relaxed text-chalk-400">{t.explanation}</p>
                {t.glossaryId && <Link href={`/glossary#${t.glossaryId}`} className="mt-2 inline-block text-sm text-grass-400">Glossary: {t.name} →</Link>}
                <div className="mt-4"><TacticDiagram id={t.id} /></div>
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  )
}
