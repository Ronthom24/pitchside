import { test, expect } from '@playwright/test'

test('onboarding gives a path and club shortlist, then starts a lesson', async ({ page }) => {
  await page.goto('/start')
  await page.getByRole('button', { name: /I.m new/ }).click(); await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Fast, attacking football' }).click(); await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Historic, storied clubs' }).click(); await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Next' }).click(); await page.getByRole('button', { name: 'Next' }).click()
  await page.getByRole('button', { name: 'Indian Super League' }).click()
  await page.getByRole('button', { name: 'Show my path' }).click()
  await expect(page.getByTestId('onboarding-result')).toContainText('Newcomer')
  const first = page.getByRole('button', { pressed: false }).filter({ hasText: 'Tap to follow' }).first()
  await first.click()
  await page.getByRole('button', { name: /Start learning/ }).click()
  await expect(page).toHaveURL(/\/learn\/what-is-football/)
  await page.goto('/me')
  await expect(page.getByRole('heading', { name: 'My clubs' })).toBeVisible()
  await expect(page.getByText("You aren't following any clubs yet")).toHaveCount(0)
})

test('completing a quiz marks the lesson done and starts a streak', async ({ page }) => {
  await page.goto('/learn/what-is-football')
  await page.getByRole('button', { name: 'Only the goalkeeper, inside their own penalty area' }).click()
  await page.getByRole('button', { name: 'Finish' }).click()
  await expect(page.getByTestId('quiz-result')).toContainText('1 of 1')
  await page.goto('/me')
  await expect(page.getByTestId('streak')).toHaveText('1')
  await page.goto('/learn')
  await expect(page.getByLabel('Completed', { exact: true })).toHaveCount(1)
})

test('no horizontal scroll on key pages', async ({ page }) => {
  for (const url of ['/', '/learn', '/learn/offside', '/clubs', '/clubs/arsenal', '/glossary', '/tactics', '/formations', '/me']) {
    await page.goto(url)
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)
    expect(overflow, url).toBeLessThanOrEqual(0)
  }
})
