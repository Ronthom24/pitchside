import Link from 'next/link'
import { glossary } from '@/lib/content'

const terms = glossary.filter((g) => g.term.length >= 4).sort((a, b) => b.term.length - a.term.length)
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/** Links the first occurrence of each glossary term in a sentence (max 3), so jargon is one tap from its definition. */
export default function GlossaryText({ text, max = 3 }: { text: string; max?: number }) {
  const found: { start: number; end: number; id: string }[] = []
  for (const t of terms) {
    if (found.length >= max) break
    const m = new RegExp(`\\b${esc(t.term)}\\b`, 'i').exec(text)
    if (m && !found.some((f) => m.index < f.end && m.index + m[0].length > f.start)) found.push({ start: m.index, end: m.index + m[0].length, id: t.id })
  }
  found.sort((a, b) => a.start - b.start)
  const out: React.ReactNode[] = []
  let at = 0
  for (const f of found) {
    out.push(text.slice(at, f.start))
    out.push(<Link key={f.id} href={`/glossary#${f.id}`} className="text-grass-400 underline decoration-dotted underline-offset-4">{text.slice(f.start, f.end)}</Link>)
    at = f.end
  }
  out.push(text.slice(at))
  return <>{out}</>
}
