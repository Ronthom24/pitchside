// Fetches every footballer on Wikidata with N+ language links (default 3, about 190k people) and writes
// data/players.ndjson, one player per line, ready for scripts/load-players.ts.
// Wikidata is CC0. Chunked by birth year and notability so no query times out; every raw chunk is cached
// in data/.cache/players so a failed or interrupted run resumes where it stopped.
//
//   npx tsx scripts/import-wikidata-players.ts            # fetch (resumable) then assemble
//   npx tsx scripts/import-wikidata-players.ts --assemble # just rebuild the ndjson from the cache
//   npx tsx scripts/import-wikidata-players.ts --min=8    # higher notability bar
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync, createWriteStream } from 'node:fs'
import path from 'node:path'
import { deriveStatus, type Stint } from '../src/lib/players/status'

const ROOT = path.resolve(__dirname, '..')
const CACHE = path.join(ROOT, 'data', '.cache', 'players')
const UA = 'pitchside-content-import/1.0 (open-source football education project)'
const NOW = new Date()
const AS_OF = NOW.toISOString().slice(0, 10)
const MIN = Number((process.argv.find((a) => a.startsWith('--min=')) ?? '--min=3').slice(6))
mkdirSync(CACHE, { recursive: true })

interface Chunk { y0: number | null; y1: number | null; s0: number; s1: number } // y: birth years [y0, y1), null = unknown birth; s: sitelink band
const key = (c: Chunk) => `${c.y0 ?? 'nobirth'}-${c.y1 ?? 'x'}_s${c.s0}-${c.s1}`

const where = (c: Chunk) => `?p wdt:P106 wd:Q937857; wdt:P31 wd:Q5; wikibase:sitelinks ?sl. FILTER(?sl >= ${c.s0} && ?sl <= ${c.s1})
  ${c.y0 === null ? 'FILTER NOT EXISTS { ?p wdt:P569 [] }' : `?p wdt:P569 ?b. FILTER(?b >= "${String(c.y0).padStart(4, '0')}-01-01T00:00:00Z"^^xsd:dateTime && ?b < "${String(c.y1).padStart(4, '0')}-01-01T00:00:00Z"^^xsd:dateTime)`}`

const qCore = (c: Chunk) => `SELECT ?p ?pLabel ?sl (SAMPLE(?b2) AS ?birth) (SAMPLE(?d2) AS ?death) (SAMPLE(?g2) AS ?gender) (MAX(?we2) AS ?workEnd) WHERE {
  ${where(c)}
  OPTIONAL { ?p wdt:P569 ?b2 } OPTIONAL { ?p wdt:P570 ?d2 } OPTIONAL { ?p wdt:P21 ?g2 } OPTIONAL { ?p wdt:P2032 ?we2 }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} GROUP BY ?p ?pLabel ?sl`
const qAttr = (c: Chunk) => `SELECT ?p ?k ?xLabel WHERE {
  ${where(c)}
  { ?p wdt:P27 ?x. BIND("n" AS ?k) } UNION { ?p wdt:P413 ?x. BIND("p" AS ?k) }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`
const qCareer = (c: Chunk) => `SELECT ?p ?team ?teamLabel ?from ?to ?club ?nat WHERE {
  ${where(c)}
  ?p p:P54 ?st. ?st ps:P54 ?team.
  OPTIONAL { ?st pq:P580 ?from } OPTIONAL { ?st pq:P582 ?to }
  BIND(EXISTS { ?team wdt:P31 wd:Q476028 } AS ?club) BIND(EXISTS { ?team wdt:P31 wd:Q6979593 } AS ?nat)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`

type B = Record<string, { value: string }>
class Timeout extends Error {}
async function sparql(q: string): Promise<B[]> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), 80_000)
    try {
      const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json' }, signal: ctl.signal })
      if (r.ok) return ((await r.json()) as { results: { bindings: B[] } }).results.bindings
      if (r.status === 429) { await new Promise((res) => setTimeout(res, 15_000 * attempt)); continue }
      if (r.status >= 500) throw new Timeout(String(r.status))
      throw new Error(`Wikidata ${r.status}`)
    } catch (e) { if (e instanceof Timeout || (e as Error).name === 'AbortError') throw new Timeout('timeout'); throw e } finally { clearTimeout(t) }
  }
  throw new Timeout('rate limited')
}

function split(c: Chunk): Chunk[] {
  if (c.y0 !== null && c.y1! - c.y0 > 1) { const m = Math.floor((c.y0 + c.y1!) / 2); return [{ ...c, y1: m }, { ...c, y0: m }] }
  if (c.s1 - c.s0 >= 1) {
    const hi = c.s1 > 5000 ? 12 : c.s1, m = Math.floor((c.s0 + hi) / 2)
    return c.s1 > 5000 ? [{ ...c, s1: m }, { ...c, s0: m + 1 }] : [{ ...c, s1: m }, { ...c, s0: m + 1 }]
  }
  return []
}

async function fetchChunk(c: Chunk): Promise<void> {
  const f = path.join(CACHE, key(c) + '.json')
  if (existsSync(f)) return
  try {
    const core = await sparql(qCore(c)); await sleep()
    const attr = await sparql(qAttr(c)); await sleep()
    const career = await sparql(qCareer(c)); await sleep()
    writeFileSync(f, JSON.stringify({ core, attr, career }))
    console.log(`${key(c).padEnd(26)} ${core.length} players, ${career.length} stints`)
  } catch (e) {
    if (!(e instanceof Timeout)) throw e
    const parts = split(c)
    if (!parts.length) { console.log(`${key(c)} too big and cannot split, skipped`); return }
    console.log(`${key(c)} timed out, splitting`)
    for (const p of parts) await fetchChunk(p)
  }
}
const sleep = () => new Promise((res) => setTimeout(res, 1500))

async function fetchAll() {
  const chunks: Chunk[] = [{ y0: 1850, y1: 1940, s0: MIN, s1: 100000 }]
  for (let y = 1940; y < NOW.getFullYear() - 14; y += 3) chunks.push({ y0: y, y1: y + 3, s0: MIN, s1: 100000 })
  // Players with no recorded birth date go last: that query form is slow on Wikidata and they are rarely notable.
  chunks.push({ y0: null, y1: null, s0: MIN, s1: 100000 })
  for (const c of chunks) await fetchChunk(c)
}

const slug = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const yr = (v?: string) => { const n = v ? Number(v.slice(0, 4)) : NaN; return Number.isFinite(n) && n > 1800 ? n : null }
const day = (v?: string) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null)
const qid = (u: string) => u.split('/').pop()!
const NATIONAL = /\b(national|under[- ]?\d+|u-?\d{2})\b/i

function assemble() {
  const out = createWriteStream(path.join(ROOT, 'data', 'players.ndjson'))
  const seen = new Set<string>(); const slugs = new Set<string>()
  const stat = { total: 0, active: 0, retired: 0, deceased: 0, unconfirmed: 0 }
  for (const f of readdirSync(CACHE).filter((x) => x.endsWith('.json'))) {
    const { core, attr, career } = JSON.parse(readFileSync(path.join(CACHE, f), 'utf8')) as { core: B[]; attr: B[]; career: B[] }
    const nat = new Map<string, Set<string>>(), pos = new Map<string, Set<string>>(), stints = new Map<string, B[]>()
    for (const r of attr) { const m = r.k.value === 'n' ? nat : pos; const id = qid(r.p.value); const l = r.xLabel?.value; if (l && !/^Q\d+$/.test(l)) (m.get(id) ?? m.set(id, new Set()).get(id)!).add(l) }
    for (const r of career) { const id = qid(r.p.value); (stints.get(id) ?? stints.set(id, []).get(id)!).push(r) }
    for (const r of core) {
      const id = qid(r.p.value); const name = r.pLabel?.value
      if (!name || /^Q\d+$/.test(name) || seen.has(id)) continue
      seen.add(id)
      const clubs: (Stint & { nat?: boolean })[] = [], teams: Stint[] = []
      const dedupe = new Set<string>()
      for (const s of stints.get(id) ?? []) {
        const label = s.teamLabel?.value ?? ''; if (!label || /^Q\d+$/.test(label)) continue
        const st: Stint = { club: label, wd: qid(s.team.value), from: yr(s.from?.value), to: yr(s.to?.value) }
        const k = `${st.wd}|${st.from}|${st.to}`; if (dedupe.has(k)) continue; dedupe.add(k)
        const isNat = s.nat?.value === 'true' || (s.club?.value !== 'true' && NATIONAL.test(label))
        ;(isNat ? teams : clubs).push(st)
      }
      const byFrom = (a: Stint, b: Stint) => (a.from ?? a.to ?? 0) - (b.from ?? b.to ?? 0)
      clubs.sort(byFrom); teams.sort(byFrom)
      const birth = day(r.birth?.value), death = day(r.death?.value)
      const st = deriveStatus({ birth, death, workEnd: yr(r.workEnd?.value), clubs, year: NOW.getFullYear() })
      let s = `${slug(name) || 'player'}-${id.toLowerCase()}`; if (slugs.has(s)) s += '-x'; slugs.add(s)
      const g = r.gender?.value ? (r.gender.value.endsWith('Q6581072') ? 'female' : r.gender.value.endsWith('Q6581097') ? 'male' : null) : null
      out.write(JSON.stringify({
        wikidata: id, slug: s, name, birth_date: birth, death_date: death, gender: g,
        nationalities: [...(nat.get(id) ?? [])], positions: [...(pos.get(id) ?? [])],
        status: st.status, status_basis: st.basis, current_club: st.current?.club ?? null, current_club_wikidata: st.current?.wd ?? null,
        career: clubs.map(({ club, wd, from, to }) => ({ club, wd, from, to })), national_teams: teams.map(({ club, wd, from, to }) => ({ team: club, wd, from, to })),
        sitelinks: Number(r.sl.value), as_of: AS_OF,
      }) + '\n')
      stat.total++; stat[st.status]++
    }
  }
  out.end()
  console.log('assembled', stat)
}

async function main() {
  if (!process.argv.includes('--assemble')) await fetchAll()
  assemble()
}
main().catch((e) => { console.error(e); process.exit(1) })
