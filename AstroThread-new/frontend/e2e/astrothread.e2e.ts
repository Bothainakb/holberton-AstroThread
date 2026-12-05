import { existsSync, readFileSync } from 'node:fs'
import { expect, test } from '@playwright/test'

const SHOTS = '../docs/screenshots'
const BACKEND_LOG = 'e2e/.backend.log'

function latestCode(email: string): string | null {
  if (!existsSync(BACKEND_LOG)) {
    return null
  }
  const pattern = new RegExp(`code for ${email.replace(/[.+]/g, '\\$&')}: (\\d{6})`, 'g')
  const matches = [...readFileSync(BACKEND_LOG, 'utf8').matchAll(pattern)]
  return matches.length > 0 ? matches[matches.length - 1][1] : null
}

test('a visitor searches for a topic and opens a paper', async ({ page }) => {
  await page.goto('/')
  const searchBox = page.getByRole('searchbox', { name: 'Search papers and topics' })
  await expect(searchBox).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/01-home.png` })

  await searchBox.fill('black holes')
  await searchBox.press('Enter')
  await expect(page).toHaveURL(/\/search\?q=black/)
  const firstPaper = page.locator('.paper-card__title-link').first()
  await expect(firstPaper).toBeVisible({ timeout: 45_000 })
  await page.screenshot({ path: `${SHOTS}/02-search-results.png`, fullPage: true })

  await firstPaper.click()
  await expect(page).toHaveURL(/\/papers\//)
  await expect(page.locator('#paper-title')).toBeVisible({ timeout: 45_000 })
  await page.screenshot({ path: `${SHOTS}/03-paper-details.png`, fullPage: true })
})

test('a new user creates an account with a one-time code', async ({ page }) => {
  const email = `e2e-${Date.now()}@example.com`

  await page.goto('/sign-up')
  await page.getByLabel('Full name', { exact: true }).fill('Sara Alharbi')
  await page.getByLabel('Email', { exact: true }).fill(email)
  await page.getByRole('checkbox').check()
  await page.screenshot({ path: `${SHOTS}/04-sign-up.png` })

  await page.getByRole('button', { name: 'Send code' }).click()
  const firstDigit = page.getByLabel('Digit 1')
  await expect(firstDigit).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/05-enter-code.png` })

  await expect.poll(() => latestCode(email), { timeout: 15_000 }).not.toBeNull()
  await firstDigit.fill(latestCode(email)!)
  await expect(page.getByText('Account created. Welcome, Sara.')).toBeVisible()
  await page.screenshot({ path: `${SHOTS}/06-account-created.png` })
})