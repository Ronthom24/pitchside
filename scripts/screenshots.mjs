// Captures the README screenshots from a running server (default http://localhost:3100).
// Run the server with PITCHSIDE_FAKE_DATA=1 so the match pages have content; the
// "TEST DATA" banner is visible on those shots on purpose.
import { chromium } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const base = process.env.BASE_URL ?? 'http://localhost:3100'
const out = 'docs/screenshots'
mkdirSync(out, { recursive: true })

const shots = [
  { name: 'home', path: '/', mobile: true },
  { name: 'learn', path: '/learn', mobile: true },
  { name: 'lesson-offside', path: '/learn/offside', mobile: true },
  { name: 'club', path: '/clubs/arsenal', mobile: true },
  { name: 'matches', path: '/matches', mobile: true },
  { name: 'daily', path: '/daily', mobile: true },
  { name: 'classic', path: '/classics/2018-world-cup-final', mobile: false },
]

const browser = await chromium.launch()
for (const s of shots) {
  const ctx = await browser.newContext({
    viewport: s.mobile ? { width: 375, height: 800 } : { width: 1200, height: 900 },
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  })
  const page = await ctx.newPage()
  const res = await page.goto(base + s.path, { waitUntil: 'networkidle' })
  if (!res || res.status() !== 200) console.warn(`${s.path}: HTTP ${res?.status()}`)
  await page.waitForTimeout(400)
  await page.screenshot({ path: `${out}/${s.name}.png`, fullPage: !s.mobile })
  await ctx.close()
  console.log('shot', s.name)
}
await browser.close()
