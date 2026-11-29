import { expect, type Page, test } from '@playwright/test'

const POLL = { timeout: 15_000 }

function settledOn(page: Page, path: string) {
  return () =>
    page.evaluate(
      (expected) =>
        location.pathname === expected &&
        (document.querySelector('main')?.textContent ?? '').trim().length > 100,
      path,
    )
}

async function ready(page: Page) {
  await page.waitForLoadState('networkidle')
  await expect
    .poll(
      () =>
        page.evaluate(
          () => document.querySelectorAll('[data-aos].aos-animate').length > 0,
        ),
      POLL,
    )
    .toBe(true)
}

test.describe('Navigation', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('swaps pages without a covering curtain', async ({ page }) => {
    await page.goto('/')
    await ready(page)

    expect(await page.locator('[data-page-curtain]').count()).toBe(0)

    await page.locator('a[href="/about"]').first().click()
    await expect.poll(settledOn(page, '/about'), POLL).toBe(true)
    expect(await page.locator('[data-page-curtain]').count()).toBe(0)
  })

  test('survives back and forward without errors', async ({ page }) => {
    const errors: string[] = []
    page.on('pageerror', (error) => errors.push(error.message))

    await page.goto('/')
    await ready(page)
    await page.locator('a[href="/about"]').first().click()
    await expect.poll(settledOn(page, '/about'), POLL).toBe(true)
    await page.goBack()
    await expect.poll(settledOn(page, '/'), POLL).toBe(true)
    await page.locator('a[href="/projects"]').first().click()
    await expect.poll(settledOn(page, '/projects'), POLL).toBe(true)
    await page.goBack()
    await expect.poll(settledOn(page, '/'), POLL).toBe(true)
    await page.goForward()
    await expect.poll(settledOn(page, '/projects'), POLL).toBe(true)

    expect(errors).toEqual([])
  })
})

test.describe('Contact block', () => {
  test.use({ viewport: { width: 1440, height: 900 } })

  test('expands to full width as it scrolls into view', async ({ page }) => {
    const inset = () =>
      page.evaluate(() => {
        const clip = (document.querySelector('#contact') as HTMLElement).style
          .clipPath
        return Math.max(0, ...(clip.match(/[\d.]+/g) ?? []).map(Number))
      })
    const jumpTo = (offset: number) =>
      page.evaluate((extra) => {
        const contact = document.querySelector('#contact')
        window.scrollTo({
          top:
            (contact?.getBoundingClientRect().top ?? 0) +
            window.scrollY +
            extra,
          behavior: 'instant',
        })
      }, offset)

    await page.goto('/')
    await ready(page)
    await jumpTo(-880)
    await expect.poll(inset, POLL).toBeGreaterThan(1)

    await jumpTo(0)
    await expect.poll(inset, POLL).toBe(0)
  })
})
