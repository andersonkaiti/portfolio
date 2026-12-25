import { expect, test } from '@playwright/test'

test.describe('Hero figure', () => {
  test('ships the release terminal in the server HTML', async ({ request }) => {
    const html = await (await request.get('/')).text()

    expect(html).toContain('pnpm release')
    expect(html).toContain('vitest')
  })

  test('labels the terminal as an image', async ({ page }) => {
    await page.goto('/')

    const figure = page.locator('figure.release-figure')
    await expect(figure).toHaveAttribute('role', 'img')
    await expect(figure).toHaveAttribute('aria-label', /terminal/i)
  })
})
