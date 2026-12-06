// Keeps only players who have ever played for a club that is in a tier 1 or tier 2 league (as the club directory
// records its league), from data/players.ndjson -> data/players.top.ndjson. Tier 1/2 league names are curated below
// per country because Wikidata league labels are free text.
//   npx tsx scripts/filter-players.ts
import { createReadStream, createWriteStream } from 'node:fs'
import { createInterface } from 'node:readline'
import path from 'node:path'
import dir from '../content/club_directory.json'

const TOP: Record<string, string[]> = {
  albania: ['Albanian Superliga', 'Albanian First Division'], andorra: ['Primera Divisió', 'Segona Divisió'],
  armenia: ['Armenian Premier League', 'Armenian First League'], austria: ['Bundesliga', 'Austrian Football Second League'],
  azerbaijan: ['Azerbaijan Premier League', 'Azerbaijan First Division'], belarus: ['Belarusian Premier League', 'Belarusian First League'],
  belgium: ['Belgian Pro League', 'Belgian First Division B', 'Challenger Pro League'],
  'bosnia-and-herzegovina': ['Premier League of Bosnia and Herzegovina', 'First League of the Federation of Bosnia and Herzegovina', 'First League of the Republika Srpska'],
  bulgaria: ['First Professional Football League', 'Bulgarian B Professional Football Group'], croatia: ['Croatian Football League', 'Prva nogometna liga'],
  cyprus: ['Cypriot First Division', 'Cypriot Second Division'], 'czech-republic': ['Czech First League', 'Czech FNL'],
  denmark: ['Danish Superliga', 'Danish 1st Division'], england: ['Premier League', 'EFL Championship'], estonia: ['Meistriliiga', 'Esiliiga'],
  finland: ['Veikkausliiga', 'Ykkösliiga', 'Ykkönen'], france: ['Ligue 1', 'Ligue 2'], georgia: ['Erovnuli Liga', 'Erovnuli Liga 2'],
  germany: ['Bundesliga', '2. Bundesliga'], greece: ['Super League Greece', 'Super League Greece 2'], hungary: ['Nemzeti Bajnokság I', 'Nemzeti Bajnokság II'],
  iceland: ['Besta deild karla', '1. deild karla'], india: ['Indian Super League', 'National Football League', 'Indian Football League'],
  ireland: ['League of Ireland', 'League of Ireland Premier Division', 'League of Ireland First Division'], italy: ['Serie A', 'Serie B'],
  kazakhstan: ['Kazakhstan Premier League', 'Kazakhstan First League'], kosovo: ['Football Superleague of Kosovo', 'First Football League of Kosovo'],
  latvia: ['Latvian Higher League', 'Latvian First League'], liechtenstein: ['Swiss Super League', 'Challenge League'], lithuania: ['A Lyga', 'TOPLYGA', 'First League'],
  luxembourg: ['Luxembourg National Division', 'Luxembourg Division of Honour'], malta: ['Maltese Premier League', 'Maltese First Division'],
  moldova: ['Moldovan National Division', 'Moldovan Liga 1'], monaco: ['Ligue 1'], montenegro: ['Montenegrin First League', 'Montenegrin Second League'],
  netherlands: ['Eredivisie', 'Eerste Divisie'], 'north-macedonia': ['First Macedonian Football League', 'Macedonian Second Football League'],
  'northern-ireland': ['NIFL Premiership', 'NIFL Championship'], norway: ['Eliteserien', '1. divisjon football'], poland: ['Ekstraklasa', 'I liga'],
  portugal: ['Primeira Liga', 'Liga Portugal 2'], romania: ['Liga I', 'Liga II'], russia: ['Russian Premier League', 'Russian First League'],
  'san-marino': ['Campionato Sammarinese di Calcio'], 'saudi-arabia': ['Saudi Pro League', 'Saudi First Division League', 'Saudi The first Division'],
  scotland: ['Scottish Premiership', 'Scottish Championship', 'Scottish Football League First Division'], serbia: ['Serbian SuperLiga', 'Serbian First League'],
  slovakia: ['Slovak First Football League', 'Slovak Second Football League'], slovenia: ['Slovenian PrvaLiga', 'Slovenian Second League'],
  spain: ['La Liga', 'LaLiga 2'], sweden: ['Allsvenskan', 'Superettan'], switzerland: ['Swiss Super League', 'Challenge League'],
  turkey: ['Süper Lig', 'TFF First League'], ukraine: ['Premier League', 'Ukrainian First League'], usa: ['Major League Soccer', 'USL Championship'],
  wales: ['Cymru Premier', 'Cymru Alliance', 'Cymru North', 'Cymru South', 'EFL Championship'],
}
const clubs = new Set<string>()
for (const c of (dir as { country_id: string; league: string | null; wikidata: string }[])) if (c.league && TOP[c.country_id]?.includes(c.league)) clubs.add(c.wikidata)
console.log(clubs.size, 'tier 1/2 clubs')

async function main() {
  const out = createWriteStream(path.resolve(__dirname, '..', 'data', 'players.top.ndjson'))
  let n = 0, kept = 0; const st: Record<string, number> = {}
  for await (const line of createInterface({ input: createReadStream(path.resolve(__dirname, '..', 'data', 'players.ndjson'), 'utf8') })) {
    if (!line.trim()) continue
    n++
    const p = JSON.parse(line)
    if (!p.career.some((s: { wd: string }) => clubs.has(s.wd))) continue
    out.write(line + '\n'); kept++; st[p.status] = (st[p.status] ?? 0) + 1
  }
  out.end()
  console.log(`kept ${kept} of ${n}`, st)
}
main()
