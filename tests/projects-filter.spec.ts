import { expect, test } from '@playwright/test'

test.describe('Projects filter', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('search and technologies take mouse clicks beside the corner figure', async ({
    page,
  }) => {
    await page.goto('/projects')
    await page.waitForLoadState('networkidle')

    await page.getByPlaceholder('Search projects...').click({ timeout: 5000 })
    await page
      .getByRole('button', { name: 'Technologies' })
      .click({ timeout: 5000 })

    await expect(page.locator('[cmdk-item]').first()).toBeVisible()
  })
})
