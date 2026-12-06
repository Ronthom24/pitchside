'use client'

import { useMemo, useState } from 'react'
import { Share2 } from 'lucide-react'
import { useUserState } from '@/lib/state/store'
import { puzzleFor, scoreGuess, shareText, MAX_GUESSES, type Cell } from '@/lib/daily'
import { dayKey } from '@/lib/dates'
import { XP_DAILY_SOLVE } from '@/lib/state/model'

const TONE: Record<Cell['mark'], string> = { hit: 'bg-grass-500/30 border-grass-400 text-chalk-50', near: 'bg-gold-500/25 border-gold-400 text-chalk-50', miss: 'bg-black/[0.04] border-black/10 text-chalk-400' }

export default function DailyPuzzle() {
  const { state, ready, saveDaily } = useUserState()
  const day = dayKey()
  const puzzle = useMemo(() => puzzleFor(day), [day])
  const [q, setQ] = useState('')
  const [copied, setCopied] = useState(false)
  if (!ready) return <div className="h-64" aria-busy="true" />

  const saved = state.daily[day] ?? { guesses: [], solved: false }
  const rows = saved.guesses.map((id) => puzzle.pool.find((e) => e.id === id)).filter((e) => !!e).map((e) => scoreGuess(puzzle.answer, e!))
  const over = saved.solved || saved.guesses.length >= MAX_GUESSES
  const options = q.trim().length >= 1 ? puzzle.pool.filter((e) => !saved.guesses.includes(e.id) && e.name.toLowerCase().includes(q.toLowerCase())).slice(0, 6) : []

  function guess(id: string) {
    const e = puzzle.pool.find((x) => x.id === id)!
    const solved = scoreGuess(puzzle.answer, e).correct
    saveDaily(day, { guesses: [...saved.guesses, id], solved }, XP_DAILY_SOLVE)
    setQ('')
  }
  async function share() {
    const text = shareText(day, puzzle.kind, rows.map((r) => r.cells), saved.solved)
    try { if (navigator.share) { await navigator.share({ text }); return } } catch { /* user cancelled */ }
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000) } catch { window.prompt('Copy your result:', text) }
  }

  return (
    <div>
      <p className="text-chalk-400">Today&apos;s mystery is a <strong className="text-chalk-50">{puzzle.kind}</strong>. You have {MAX_GUESSES} guesses. Green is an exact match; yellow is close (arrows say whether to go earlier ↑ or later ↓).</p>

      <ol className="mt-6 space-y-2" aria-label="Your guesses" data-testid="guesses">
        {rows.map((r, i) => (
          <li key={i} className="surface p-3"><p className="mb-2 text-sm font-semibold text-chalk-50">{puzzle.pool.find((e) => e.id === saved.guesses[i])?.name}</p>
            <div className="grid grid-cols-5 gap-1.5">{r.cells.map((c) => (
              <div key={c.label} className={`rounded-lg border px-1.5 py-1.5 text-center ${TONE[c.mark]}`}><p className="text-[10px] uppercase tracking-wider opacity-70">{c.label}</p><p className="mt-0.5 break-words text-xs font-medium leading-tight">{c.value}{c.arrow ? ` ${c.arrow}` : ''}</p>
                <span className="sr-only">{c.mark === 'hit' ? 'exact match' : c.mark === 'near' ? 'close' : 'no match'}</span></div>))}</div></li>
        ))}
        {Array.from({ length: over ? 0 : MAX_GUESSES - rows.length }).map((_, i) => <li key={`e${i}`} className="h-2 rounded-full bg-black/[0.05]" aria-hidden />)}
      </ol>

      {!over ? (
        <div className="relative mt-6">
          <label htmlFor="guess" className="mb-1 block text-sm text-chalk-200">Guess {saved.guesses.length + 1} of {MAX_GUESSES}</label>
          <input id="guess" value={q} onChange={(e) => setQ(e.target.value)} autoComplete="off" placeholder={`Type a ${puzzle.kind}'s name…`} className="w-full rounded-xl border border-black/15 bg-ink-900 px-4 py-3 text-chalk-50 placeholder:text-chalk-500" />
          {options.length > 0 && <ul role="listbox" aria-label="Suggestions" className="mt-2 overflow-hidden rounded-xl border border-black/10 bg-ink-900">
            {options.map((o) => <li key={o.id} role="option" aria-selected={false}><button className="w-full px-4 py-3 text-left text-chalk-50 hover:bg-black/10" onClick={() => guess(o.id)}>{o.name}</button></li>)}</ul>}
        </div>
      ) : (
        <div className="surface mt-6 p-5" role="status" data-testid="daily-over">
          <p className="font-display text-2xl text-chalk-50">{saved.solved ? `Solved in ${rows.length}!` : `Not today. It was ${puzzle.answer.name}.`}</p>
          <p className="mt-1 text-sm text-chalk-400">{saved.solved ? `+${XP_DAILY_SOLVE} XP. ` : ''}A new puzzle arrives at midnight.</p>
          <button onClick={share} className="btn btn-primary mt-4"><Share2 size={16} aria-hidden /> {copied ? 'Copied!' : 'Share result'}</button>
        </div>
      )}
    </div>
  )
}
