import { test, expect } from '@playwright/test'

// Runs against SYNTHETIC data (PITCHSIDE_FAKE_DATA=1 in playwright.config.ts). Pages must say so.
test('matches list shows upcoming primers, results, and the TEST DATA banner', async ({ page }) => {
  await page.goto('/matches')
  await expect(page.getByRole('alert').filter({ hasText: 'TEST DATA' })).toBeVisible()
  await expect(page.getByRole('link', { name: /Arsenal FC v Manchester City FC/ })).toBeVisible()
})

test('a primer explains stakes, shows shapes with jargon linked', async ({ page }) => {
  await page.goto('/matches/9001')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Arsenal FC (1st) host Manchester City FC (2nd)')
  await expect(page.getByRole('heading', { name: 'Why it matters' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'The shapes' })).toBeVisible()
  await expect(page.getByRole('img', { name: /lined up in a 4-3-3/ }).first()).toBeVisible()
  await expect(page.getByText('Pitchside explains the situation; it does not predict results.')).toBeVisible()
})

test('a finished match explains what decided it', async ({ page }) => {
  await page.goto('/matches/9101')
  await expect(page.getByRole('heading', { name: 'What decided it' })).toBeVisible()
  await expect(page.getByText(/late winner/)).toBeVisible()
})

test('context page reads the table in plain language', async ({ page }) => {
  await page.goto('/context/PL')
  await expect(page.getByText(/title|early/i).first()).toBeVisible()
  await expect(page.getByRole('table')).toBeVisible()
})

test('followed club shows up in the My Club feed', async ({ page }) => {
  await page.goto('/clubs/arsenal')
  await page.getByRole('button', { name: 'Follow Arsenal' }).click()
  await page.goto('/me')
  await expect(page.getByTestId('club-feed-list')).toContainText('Arsenal FC')
})

test('match pages do not overflow at 375px', async ({ page }) => {
  for (const u of ['/matches', '/matches/9001', '/matches/9101', '/context/PL']) {
    await page.goto(u)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), u).toBeLessThanOrEqual(0)
  }
})
