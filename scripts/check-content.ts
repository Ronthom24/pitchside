import { loadDataset, type Dataset } from '../src/lib/content/dataset'
import { validateDataset } from '../src/lib/content/validate'

let d: Dataset
try {
  d = loadDataset()
} catch (e) {
  const issues = (e as { issues?: { path: PropertyKey[]; message: string }[] }).issues
  const lines = issues
    ? issues.slice(0, 25).map((i) => '  ' + i.path.map(String).join('.') + ': ' + i.message)
    : [String(e)]
  console.error('Schema validation failed:\n' + lines.join('\n') + (issues && issues.length > 25 ? `\n  ...and ${issues.length - 25} more` : ''))
  process.exit(1)
}

const issues = validateDataset(d)
for (const i of issues) console.log(`${i.level === 'error' ? 'ERROR' : 'warn '} ${i.where}: ${i.message}`)
const errors = issues.filter((i) => i.level === 'error')
console.log(`\ncontent: ${d.clubs.length} clubs, ${d.players.length} players, ${d.lessons.length} lessons, ${d.glossary.length} glossary terms, ${d.history.length} history events`)
console.log(errors.length ? `${errors.length} error(s)` : 'OK: every record has a source and as_of, all references resolve')
process.exit(errors.length ? 1 : 0)
