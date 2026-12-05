import { test, expect } from '@playwright/test'

test('every-club directory: countries, search and a directory club page', async ({ page }) => {
  await page.goto('/clubs/all')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('clubs, by country')
  await page.getByLabel('Search every club').fill('Chennaiyin')
  const hit = page.getByRole('link', { name: /Chennaiyin/ }).first()
  await expect(hit).toBeVisible()
  await hit.click()
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Chennaiyin')
  await expect(page.getByText('Wikidata Q')).toBeVisible()
})

test('country page lists clubs by league', async ({ page }) => {
  await page.goto('/clubs/country/saudi-arabia')
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Saudi Arabia')
  await expect(page.locator('h2').first()).toBeVisible()
})
