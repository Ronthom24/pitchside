import fs from 'node:fs'
import path from 'node:path'

/** Required attribution for StatsBomb Open Data. Renders the logo when public/statsbomb-logo.png exists (see LICENSE.statsbomb.md). */
export default function StatsBombCredit() {
  const hasLogo = fs.existsSync(path.join(process.cwd(), 'public', 'statsbomb-logo.png'))
  return (
    <p className="mt-10 flex flex-wrap items-center gap-3 text-xs text-chalk-500">
      {hasLogo && <a href="https://statsbomb.com" target="_blank" rel="noopener"><img src="/statsbomb-logo.png" alt="StatsBomb" className="h-6 w-auto" /></a>}
      <span>Data: <a href="https://statsbomb.com" target="_blank" rel="noopener" className="text-chalk-300 underline">StatsBomb</a> Open Data. Historic data from a past match, not live.</span>
    </p>
  )
}
