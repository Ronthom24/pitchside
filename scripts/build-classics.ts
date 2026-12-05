/**
 * Derives compact "classic match" files from StatsBomb Open Data (https://github.com/statsbomb/open-data).
 *   npx tsx scripts/build-classics.ts <dir with matches/events/lineups json> 
 * The raw files are NOT committed; only the derived, much smaller files in content/classics/ are.
 * Licence: see content/classics/LICENSE.statsbomb.md. Credit to StatsBomb is shown on every classics page.
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { deriveClassic, type RawEvent, type RawLineup } from '../src/lib/classics/derive'

const dir = process.argv[2]
if (!dir) { console.error('usage: build-classics <raw dir>'); process.exit(1) }
const MATCHES: { id: string; sb: number; matchesFile: string; title: string }[] = [
  { id: '2018-world-cup-final', sb: 8658, matchesFile: 'm43_3.json', title: 'France 4-2 Croatia: the 2018 World Cup final' },
  { id: '2022-world-cup-final', sb: 3869685, matchesFile: 'm43_106.json', title: 'Argentina 3-3 France: the 2022 World Cup final' },
  { id: 'euro-2024-final', sb: 3943043, matchesFile: 'm55_282.json', title: 'Spain 2-1 England: the Euro 2024 final' },
]
mkdirSync('content/classics', { recursive: true })
for (const m of MATCHES) {
  const meta = (JSON.parse(readFileSync(join(dir, m.matchesFile), 'utf8')) as any[]).find((x) => x.match_id === m.sb)  
  const events = JSON.parse(readFileSync(join(dir, `e${m.sb}.json`), 'utf8')) as RawEvent[]
  const lineups = JSON.parse(readFileSync(join(dir, `l${m.sb}.json`), 'utf8')) as RawLineup[]
  const out = deriveClassic({ id: m.id, title: m.title, meta, events, lineups })
  writeFileSync(`content/classics/${m.id}.json`, JSON.stringify(out) + '\n')
  console.log(m.id, `${JSON.stringify(out).length} bytes`, out.teams.map((t) => `${t.name} xG ${t.xg.toFixed(2)} shots ${t.shots.length}`).join(' | '))
}
