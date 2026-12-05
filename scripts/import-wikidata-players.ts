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

type B = Record<string, { value: string }>
class Timeout extends Error {}

async function sparql(q: string, accept = 'application/sparql-results+json', ms = 80_000): Promise<Response> {
  for (let attempt = 1; ; attempt++) {
    const ctl = new AbortController(); const t = setTimeout(() => ctl.abort(), ms)
    try {
      const r = await fetch('https://query.wikidata.org/sparql?' + (accept.includes('json') ? 'format=json&' : '') + 'query=' + encodeURIComponent(q), { headers: { 'User-Agent': UA, Accept: accept }, signal: ctl.signal })
      if (r.status === 429) { await new Promise((res) => setTimeout(res, 15_000 * attempt)); if (attempt < 5) continue }
      if (!r.ok) throw new Timeout(`Wikidata ${r.status}`)
      return r
    } catch (e) {
      if (attempt >= 3) throw new Timeout(String((e as Error)?.message ?? e))
      await new Promise((res) => setTimeout(res, 10_000 * attempt))
    } finally { clearTimeout(t) }
  }
}
const rows = async (q: string): Promise<B[]> => {
  // body can drop mid-transfer: read it inside the retry loop too
  for (let attempt = 1; ; attempt++) {
    try { return ((await (await sparql(q)).json()) as { results: { bindings: B[] } }).results.bindings }
    catch (e) { if (attempt >= 3) throw new Timeout(String((e as Error)?.message ?? e)); await new Promise((res) => setTimeout(res, 10_000 * attempt)) }
  }
}

// Phase 1: every footballer id with 3+ language links, most notable first (one cheap query, ~45 s).
async function loadIds(): Promise<{ id: string; sl: number }[]> {
  const f = path.join(ROOT, 'data', `ids-min${MIN}.csv`)
  if (!existsSync(f)) {
    console.log('fetching the player id list...')
    const r = await sparql(`SELECT ?p ?sl WHERE { ?p wdt:P106 wd:Q937857; wdt:P31 wd:Q5; wikibase:sitelinks ?sl. FILTER(?sl >= ${MIN}) }`, 'text/csv', 170_000)
    writeFileSync(f, await r.text())
  }
  const out = readFileSync(f, 'utf8').split(String.fromCharCode(10)).slice(1).filter(Boolean).map((l) => { const [u, sl] = l.split(','); return { id: u.split('/').pop()!, sl: Number(sl) } })
  return out.sort((a, b) => b.sl - a.sl || a.id.localeCompare(b.id))
}

// Phase 2: details for a few hundred ids at a time. VALUES-bound queries are cheap, unlike scans.
const vals = (ids: string[]) => `VALUES ?p { ${ids.map((i) => 'wd:' + i).join(' ')} }`
const qCore = (ids: string[]) => `SELECT ?p ?pLabel (SAMPLE(?b2) AS ?birth) (SAMPLE(?d2) AS ?death) (SAMPLE(?g2) AS ?gender) (MAX(?we2) AS ?workEnd) WHERE {
  ${vals(ids)}
  OPTIONAL { ?p wdt:P569 ?b2 } OPTIONAL { ?p wdt:P570 ?d2 } OPTIONAL { ?p wdt:P21 ?g2 } OPTIONAL { ?p wdt:P2032 ?we2 }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} GROUP BY ?p ?pLabel`
const qAttr = (ids: string[]) => `SELECT ?p ?k ?xLabel WHERE {
  ${vals(ids)}
  { ?p wdt:P27 ?x. BIND("n" AS ?k) } UNION { ?p wdt:P413 ?x. BIND("p" AS ?k) }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`
const qCareer = (ids: string[]) => `SELECT ?p ?team ?teamLabel ?from ?to ?club ?nat WHERE {
  ${vals(ids)}
  ?p p:P54 ?st. ?st ps:P54 ?team.
  OPTIONAL { ?st pq:P580 ?from } OPTIONAL { ?st pq:P582 ?to }
  BIND(EXISTS { ?team wdt:P31 wd:Q476028 } AS ?club) BIND(EXISTS { ?team wdt:P31 wd:Q6979593 } AS ?nat)
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
}`

const sleep = () => new Promise((res) => setTimeout(res, 1200))
let done = 0
async function fetchBatch(ids: { id: string; sl: number }[], name: string, total: number): Promise<void> {
  const f = path.join(CACHE, name + '.json')
  if (existsSync(f)) return
  const list = ids.map((x) => x.id), sl = new Map(ids.map((x) => [x.id, x.sl]))
  try {
    const core = await rows(qCore(list)); await sleep()
    const attr = await rows(qAttr(list)); await sleep()
    const career = await rows(qCareer(list)); await sleep()
    for (const r of core) r.sl = { value: String(sl.get(r.p.value.split('/').pop()!) ?? MIN) }
    writeFileSync(f, JSON.stringify({ core, attr, career }))
    done += ids.length
    console.log(`${name} ok (${done.toLocaleString('en-GB')} of ${total.toLocaleString('en-GB')} ids done)`)
  } catch (e) {
    if (ids.length <= 25) { console.log(`${name} failed for ${ids.length} ids, skipped: ${(e as Error).message}`); return }
    console.log(`${name} failed (${(e as Error).message}), splitting`)
    const m = Math.floor(ids.length / 2)
    await fetchBatch(ids.slice(0, m), name + 'a', total); await fetchBatch(ids.slice(m), name + 'b', total)
  }
}

async function fetchAll() {
  const ids = await loadIds()
  console.log(`${ids.length.toLocaleString('en-GB')} players to fetch`)
  const BATCH = 400
  for (let i = 0; i < ids.length; i += BATCH) await fetchBatch(ids.slice(i, i + BATCH), `b${String(i / BATCH).padStart(5, '0')}`, ids.length)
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
