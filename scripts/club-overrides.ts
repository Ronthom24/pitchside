// Hand-checked fixes for Wikidata gaps in content/club_directory.json: top-flight clubs whose league is missing,
// and Champions League clubs Wikidata's league query dropped. Applied by the importer and runnable on its own:
//   npx tsx scripts/club-overrides.ts
import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'

type Club = Record<string, unknown>
const SOURCE = 'Wikidata (CC0); league added by Pitchside editorial check'
// Serie A in 2025-26. Dated 2025-26 so a later season is not claimed.
const SERIE_A = ['atalanta-bc', 'ssc-napoli', 'acf-fiorentina', 'bologna-f-c-1909', 'ss-lazio', 'torino-fc', 'udinese-calcio', 'como-1907', 'cagliari-calcio', 'genoa-cfc', 'parma-calcio-1913', 'us-lecce', 'us-sassuolo-calcio']
const EXTRA: Club[] = [
  { id: 'olympiacos-f-c', name: 'Olympiacos F.C.', country_id: 'greece', city: 'Piraeus', founded_year: 1925, league: 'Super League Greece', stadium: 'Karaiskakis Stadium', wikidata: 'Q19628', source: SOURCE, as_of: '2025-26' },
]

export function applyOverrides(all: Club[]): Club[] {
  for (const c of all) if (SERIE_A.includes(c.id as string) && !c.league) { c.league = 'Serie A'; c.source = SOURCE; c.as_of = '2025-26' }
  const have = new Set(all.map((c) => c.wikidata))
  for (const e of EXTRA) if (!have.has(e.wikidata)) all.push(e)
  return all.sort((a, b) => String(a.country_id).localeCompare(String(b.country_id)) || String(a.name).localeCompare(String(b.name)))
}

if (require.main === module) {
  const file = path.resolve(__dirname, '..', 'content', 'club_directory.json')
  const all = applyOverrides(JSON.parse(readFileSync(file, 'utf8')))
  writeFileSync(file, JSON.stringify(all, null, 1) + '\n')
  console.log(`club_directory.json: ${all.length} clubs, ${all.filter((c) => !c.league).length} without a league`)
}
