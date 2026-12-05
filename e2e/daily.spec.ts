import { test, expect } from '@playwright/test'

test('daily puzzle: guess, see feedback, persists after reload', async ({ page }) => {
  await page.goto('/daily')
  await page.getByLabel(/Guess 1 of 6/).fill('a')
  await page.getByRole('listbox', { name: 'Suggestions' }).getByRole('button').first().click()
  await expect(page.getByTestId('guesses').locator('li').first()).toContainText(/Country/)
  await page.reload()
  await expect(page.getByTestId('guesses').getByRole('listitem').filter({ hasText: 'Country' })).toHaveCount(1)
})

test('predictions explain that accounts are needed when none are configured', async ({ page }) => {
  await page.goto('/predict')
  await expect(page.getByTestId('predict-off')).toBeVisible()
})

test('daily and play pages fit 375px', async ({ page }) => {
  for (const u of ['/play', '/daily', '/predict', '/predict/leagues']) {
    await page.goto(u)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), u).toBeLessThanOrEqual(0)
  }
})
