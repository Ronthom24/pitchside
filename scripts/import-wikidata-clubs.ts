// Builds content/club_directory.json (+ any missing countries) from Wikidata.
// Wikidata is CC0. One SPARQL query per country, run politely, one at a time.
// Only facts Wikidata actually has are kept; everything else stays null.
//
//   npx tsx scripts/import-wikidata-clubs.ts            # all of Europe + India
//   npx tsx scripts/import-wikidata-clubs.ts IN DE      # just these ISO codes
import { readFileSync, writeFileSync } from 'node:fs'
import { applyOverrides } from './club-overrides'
import path from 'node:path'

const ROOT = path.resolve(__dirname, '..')
const UA = 'pitchside-content-import/1.0 (open-source football education project)'
const AS_OF = new Date().toISOString().slice(0, 10)
const SOURCE = 'Wikidata (CC0), club item linked on each page'

// [Wikidata QID, id slug, name override, ISO code, min sitelinks]. Sub-nations of the UK are handled separately.
const COUNTRIES: [string, string, string, string, number][] = [
  ['Q668', 'india', 'India', 'IN', 1],
  ['Q29', 'spain', 'Spain', 'ES', 3], ['Q38', 'italy', 'Italy', 'IT', 3], ['Q183', 'germany', 'Germany', 'DE', 3],
  ['Q142', 'france', 'France', 'FR', 3], ['Q55', 'netherlands', 'Netherlands', 'NL', 3], ['Q45', 'portugal', 'Portugal', 'PT', 3],
  ['Q31', 'belgium', 'Belgium', 'BE', 3], ['Q43', 'turkey', 'Turkey', 'TR', 3], ['Q159', 'russia', 'Russia', 'RU', 3],
  ['Q212', 'ukraine', 'Ukraine', 'UA', 3], ['Q36', 'poland', 'Poland', 'PL', 3], ['Q213', 'czech-republic', 'Czech Republic', 'CZ', 3],
  ['Q40', 'austria', 'Austria', 'AT', 3], ['Q39', 'switzerland', 'Switzerland', 'CH', 3], ['Q41', 'greece', 'Greece', 'GR', 3],
  ['Q34', 'sweden', 'Sweden', 'SE', 3], ['Q20', 'norway', 'Norway', 'NO', 3], ['Q35', 'denmark', 'Denmark', 'DK', 3],
  ['Q33', 'finland', 'Finland', 'FI', 3], ['Q189', 'iceland', 'Iceland', 'IS', 3], ['Q27', 'ireland', 'Republic of Ireland', 'IE', 3],
  ['Q403', 'serbia', 'Serbia', 'RS', 3], ['Q224', 'croatia', 'Croatia', 'HR', 3], ['Q218', 'romania', 'Romania', 'RO', 3],
  ['Q219', 'bulgaria', 'Bulgaria', 'BG', 3], ['Q28', 'hungary', 'Hungary', 'HU', 3], ['Q214', 'slovakia', 'Slovakia', 'SK', 3],
  ['Q215', 'slovenia', 'Slovenia', 'SI', 3], ['Q225', 'bosnia-and-herzegovina', 'Bosnia and Herzegovina', 'BA', 3],
  ['Q236', 'montenegro', 'Montenegro', 'ME', 3], ['Q221', 'north-macedonia', 'North Macedonia', 'MK', 3], ['Q222', 'albania', 'Albania', 'AL', 3],
  ['Q1246', 'kosovo', 'Kosovo', 'XK', 3], ['Q184', 'belarus', 'Belarus', 'BY', 3], ['Q217', 'moldova', 'Moldova', 'MD', 3],
  ['Q37', 'lithuania', 'Lithuania', 'LT', 3], ['Q211', 'latvia', 'Latvia', 'LV', 3], ['Q191', 'estonia', 'Estonia', 'EE', 3],
  ['Q229', 'cyprus', 'Cyprus', 'CY', 3], ['Q233', 'malta', 'Malta', 'MT', 3], ['Q32', 'luxembourg', 'Luxembourg', 'LU', 3],
  ['Q227', 'azerbaijan', 'Azerbaijan', 'AZ', 3], ['Q399', 'armenia', 'Armenia', 'AM', 3], ['Q230', 'georgia', 'Georgia', 'GE', 3],
  ['Q232', 'kazakhstan', 'Kazakhstan', 'KZ', 3], ['Q347', 'liechtenstein', 'Liechtenstein', 'LI', 1], ['Q235', 'monaco', 'Monaco', 'MC', 1],
  ['Q30', 'usa', 'United States', 'US', 3], ['Q851', 'saudi-arabia', 'Saudi Arabia', 'SA', 1],
  ['Q238', 'san-marino', 'San Marino', 'SM', 1], ['Q228', 'andorra', 'Andorra', 'AD', 1],
]
const UK: [string, string, string, number][] = [['Q21', 'england', 'England', 3], ['Q22', 'scotland', 'Scotland', 3], ['Q25', 'wales', 'Wales', 3], ['Q26', 'northern-ireland', 'Northern Ireland', 3]]
const FLAGS: Record<string, string> = { england: '🏴󠁧󠁢󠁥󠁮󠁧󠁿', scotland: '🏴󠁧󠁢󠁳󠁣󠁴󠁿', wales: '🏴󠁧󠁢󠁷󠁬󠁳󠁿', 'northern-ireland': '🇬🇧' }
const flag = (iso: string) => String.fromCodePoint(...[...iso.toUpperCase()].map((c) => 0x1f1a5 + c.charCodeAt(0)))

type Row = { club: { value: string }; clubLabel: { value: string }; city?: { value: string }; founded?: { value: string }; league?: { value: string }; stadium?: { value: string }; sl: { value: string } }

async function sparql(q: string): Promise<Row[]> {
  for (let attempt = 1; attempt <= 4; attempt++) {
    const r = await fetch('https://query.wikidata.org/sparql?format=json&query=' + encodeURIComponent(q), { headers: { 'User-Agent': UA, Accept: 'application/sparql-results+json' } })
    if (r.ok) return ((await r.json()) as { results: { bindings: Row[] } }).results.bindings
    if (r.status === 429 || r.status >= 500) { await new Promise((res) => setTimeout(res, 8000 * attempt)); continue }
    throw new Error(`Wikidata ${r.status}`)
  }
  throw new Error('Wikidata kept failing')
}

const clubQuery = (scope: string, minSl: number, maxSl = 100000) => `SELECT ?club ?clubLabel (SAMPLE(?c) AS ?city) (MIN(?f) AS ?founded) (SAMPLE(?l) AS ?league) (SAMPLE(?s) AS ?stadium) ?sl WHERE {
  ?club wdt:P31 wd:Q476028; wdt:P118 ?lg. ${scope}
  FILTER NOT EXISTS { ?club wdt:P576 [] }
  ?club wikibase:sitelinks ?sl. FILTER(?sl >= ${minSl} && ?sl <= ${maxSl})
  OPTIONAL { ?club wdt:P159 ?hq. ?hq rdfs:label ?c. FILTER(LANG(?c)='en') }
  OPTIONAL { ?club wdt:P571 ?fd. BIND(YEAR(?fd) AS ?f) }
  OPTIONAL { ?lg rdfs:label ?l. FILTER(LANG(?l)='en') }
  OPTIONAL { ?club wdt:P115 ?st. ?st rdfs:label ?s. FILTER(LANG(?s)='en') }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "en". }
} GROUP BY ?club ?clubLabel ?sl`

const slug = (s: string) => s.normalize('NFKD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
const norm = (s: string) => slug(s).replace(/-(fc|cf|sc|afc|ac|club|football-club)(?=-|$)/g, '').replace(/^(fc|cf|sc|afc|ac)-/, '')

async function main() {
  const only = process.argv.slice(2).map((s) => s.toUpperCase())
  const read = (f: string) => JSON.parse(readFileSync(path.join(ROOT, 'content', f), 'utf8'))
  const curated: { id: string; name: string; short_name: string; country_id: string }[] = read('clubs.json')
  const countries: { id: string; name: string; flag_emoji: string; confederation: string; source: string; as_of: string }[] = read('countries.json')
  const known = new Set(curated.flatMap((c) => [`${c.country_id}/${norm(c.name)}`, `${c.country_id}/${norm(c.short_name)}`]))

  let prevAll: Record<string, unknown>[] = []
  try { prevAll = JSON.parse(readFileSync(path.join(ROOT, 'content', 'club_directory.json'), 'utf8')) } catch {}
  const jobs: { qid: string; id: string; name: string; iso: string; minSl: number; scope: string }[] = []
  for (const [qid, id, name, iso, minSl] of COUNTRIES) if (!only.length || only.includes(iso)) jobs.push({ qid, id, name, iso, minSl, scope: `?club wdt:P17 wd:${qid}.` })
  if (!only.length || only.includes('GB')) {
    for (const [qid, id, name, minSl] of UK) {
      // England is "UK clubs with a recorded location, minus the other three nations": a path query for England alone times out on Wikidata.
      // Clubs with no recorded location are left out rather than guessed.
      const scope = id === 'england' ? '?club wdt:P17 wd:Q145. FILTER(EXISTS { ?club wdt:P159 [] } || EXISTS { ?club wdt:P115 [] })' : `?club wdt:P17 wd:Q145. { ?club wdt:P159/wdt:P131* wd:${qid} } UNION { ?club wdt:P115/wdt:P131* wd:${qid} }`
      jobs.push({ qid, id, name, iso: 'GB', minSl, scope })
    }
  }

  jobs.sort((a, b) => Number(a.id === 'england') - Number(b.id === 'england')) // England last: it needs the other nations' results
  const out = new Map<string, Record<string, unknown>>()
  const usedIds = new Set<string>(curated.map((c) => c.id))
  const perCountry: Record<string, number> = {}
  const succeeded = new Set<string>()
  for (const j of jobs) {
    process.stdout.write(`${j.name.padEnd(24)}`)
    let rows: Row[]
    if (j.id === 'england') for (const p of prevAll) if (['scotland', 'wales', 'northern-ireland'].includes(p.country_id as string)) out.set(p.wikidata as string, p)
    try {
      // Big countries are fetched in sitelink bands so no single query times out.
      const bands: [number, number][] = [[j.minSl, 100000]]
      rows = []
      for (const [lo, hi] of bands) { rows.push(...(await sparql(clubQuery(j.scope, lo, hi)))); await new Promise((res) => setTimeout(res, 2000)) }
    } catch (e) { console.log('FAILED', (e as Error).message); continue }
    let n = 0
    for (const r of rows) {
      const qid = r.club.value.split('/').pop()!
      const name = r.clubLabel.value
      if (!name || /^Q\d+$/.test(name) || out.has(qid)) continue
      if (known.has(`${j.id}/${norm(name)}`)) continue
      if (j.id === 'england' && [...out.values()].some((o) => o.wikidata === qid)) continue
      let id = slug(name) || qid.toLowerCase()
      if (usedIds.has(id)) id = `${id}-${j.id}`
      if (usedIds.has(id)) id = `${id}-${qid.toLowerCase()}`
      usedIds.add(id)
      const founded = r.founded ? Number(r.founded.value) : NaN
      out.set(qid, {
        id, name, country_id: j.id, city: r.city?.value ?? null, founded_year: Number.isFinite(founded) && founded > 1700 && founded <= new Date().getFullYear() ? founded : null,
        league: r.league?.value ?? null, stadium: r.stadium?.value ?? null, wikidata: qid, source: SOURCE, as_of: AS_OF,
      })
      n++
    }
    perCountry[j.id] = n
    succeeded.add(j.id)
    console.log(`${n} clubs`)
    if (!countries.some((c) => c.id === j.id)) {
      countries.push({ id: j.id, name: j.name, flag_emoji: FLAGS[j.id] ?? flag(j.iso), confederation: j.iso === 'IN' || j.iso === 'SA' ? 'AFC' : j.iso === 'US' ? 'CONCACAF' : 'UEFA', source: SOURCE, as_of: AS_OF })
    }
    await new Promise((res) => setTimeout(res, 2500))
  }

  // Merge with a previous run for countries not re-queried this time.
  const file = path.join(ROOT, 'content', 'club_directory.json')
  let prev: Record<string, unknown>[] = []
  try { prev = JSON.parse(readFileSync(file, 'utf8')) } catch {}
  const redone = succeeded
  const kept = prev.filter((p) => !redone.has(p.country_id as string))
  const merged = [...new Map([...kept, ...out.values()].map((x) => [x.wikidata as string, x])).values()].sort((a, b) => String(a.country_id).localeCompare(String(b.country_id)) || String(a.name).localeCompare(String(b.name)))
  const all = applyOverrides(merged)
  writeFileSync(file, JSON.stringify(all, null, 1) + '\n')
  writeFileSync(path.join(ROOT, 'content', 'countries.json'), JSON.stringify(countries, null, 2) + '\n')
  console.log(`\nclub_directory.json: ${all.length} clubs (${Object.keys(perCountry).length} countries queried)`)
}
main().catch((e) => { console.error(e); process.exit(1) })
