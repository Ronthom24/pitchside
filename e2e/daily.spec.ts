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

test('classics show shot map, passing networks and the StatsBomb credit', async ({ page }) => {
  await page.goto('/classics/2018-world-cup-final')
  await expect(page.getByRole('heading', { name: 'What the numbers say' })).toBeVisible()
  await expect(page.getByRole('img', { name: /Shot map/ })).toBeVisible()
  await expect(page.getByRole('img', { name: /passing network/ })).toHaveCount(2)
  await expect(page.getByText('StatsBomb', { exact: false }).first()).toBeVisible()
})

test('analyst, on-this-day and women\'s players pages render', async ({ page }) => {
  await page.goto('/analyst'); await expect(page.getByRole('heading', { name: 'The analyst track' })).toBeVisible()
  await page.goto('/today'); await expect(page.getByTestId('today-list').or(page.getByTestId('today-none'))).toBeVisible()
  await page.goto('/players'); await expect(page.getByText('Alexia Putellas')).toBeVisible()
  for (const u of ['/classics', '/classics/2022-world-cup-final', '/analyst', '/today', '/players', '/learn/xg-explained']) {
    await page.goto(u)
    expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth), u).toBeLessThanOrEqual(0)
  }
})
