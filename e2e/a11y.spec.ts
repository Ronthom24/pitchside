import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

// Serious/critical axe violations fail the build on the main routes.
const routes = ['/', '/start', '/learn', '/learn/offside', '/clubs/arsenal', '/matches', '/daily', '/classics/2018-world-cup-final', '/glossary', '/about']

for (const route of routes) {
  test(`a11y: ${route}`, async ({ page }) => {
    await page.goto(route)
    const results = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze()
    const bad = results.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')
    expect(bad.map((v) => `${v.id}: ${v.nodes.length} node(s) e.g. ${v.nodes[0]?.target}`)).toEqual([])
  })
}

test('every main page has a title, description and one h1', async ({ page }) => {
  for (const route of routes) {
    await page.goto(route)
    expect((await page.title()).length, route).toBeGreaterThan(5)
    expect(await page.locator('meta[name="description"]').getAttribute('content'), route).toBeTruthy()
    expect(await page.locator('h1').count(), route).toBe(1)
  }
})
