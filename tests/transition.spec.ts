import { expect, type Page, test } from '@playwright/test'

const POLL = { timeout: 15_000 }

async function recordCurtain(page: Page) {
  await page.addInitScript(() => {
    const seen = { visible: false }
    Object.assign(window, { __curtain: seen })
    const watch = () => {
      const curtain = document.querySelector('[data-page-curtain]')
      if (curtain && getComputedStyle(curtain).visibility === 'visible') {
        seen.visible = true
      }
      requestAnimationFrame(watch)
    }
    requestAnimationFrame(watch)
  })
}

function curtainSeen(page: Page) {
  return page.evaluate(
    () =>
      (window as unknown as { __curtain: { visible: boolean } }).__curtain
        .visible,
  )
}

function resetCurtainSeen(page: Page) {
  return page.evaluate(() => {
    ;(
      window as unknown as { __curtain: { visible: boolean } }
    ).__curtain.visible = false
  })
}

function settledOn(page: Page, path: string) {
  return () =>
    page.evaluate((expected) => {
      const curtain = document.querySelector('[data-page-curtain]')
      return (
        location.pathname === expected &&
        !!curtain &&
        getComputedStyle(curtain).visibility === 'hidden' &&
        (document.querySelector('main')?.textContent ?? '').trim().length > 100
      )
    }, path)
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

test.describe('Page transitions', () => {
  test.use({ viewport: { width: 1280, height: 800 } })

  test('covers the page, swaps the route and reveals it at the top', async ({
    page,
  }) => {
    await recordCurtain(page)
    await page.goto('/')
    await ready(page)
    await page.evaluate(() =>
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'instant' }),
    )
    await page.locator('a[href="/about"]').first().click()

    await expect.poll(() => curtainSeen(page), POLL).toBe(true)
    await expect.poll(settledOn(page, '/about'), POLL).toBe(true)
    expect(await page.evaluate(() => window.scrollY)).toBe(0)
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

  test('leaves same-page anchors alone', async ({ page }) => {
    await recordCurtain(page)
    await page.goto('/')
    await ready(page)
    await expect.poll(settledOn(page, '/'), POLL).toBe(true)
    await resetCurtainSeen(page)
    await page.locator('a[href="#contact"]').first().click()
    await page.waitForTimeout(1500)

    expect(await curtainSeen(page)).toBe(false)
    expect(new URL(page.url()).pathname).toBe('/')
  })

  test('navigates without the curtain when reduced motion is preferred', async ({
    page,
  }) => {
    await recordCurtain(page)
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await page.goto('/')
    await ready(page)
    await page.locator('a[href="/about"]').first().click()
    await expect.poll(() => new URL(page.url()).pathname, POLL).toBe('/about')
    await page.waitForTimeout(800)

    expect(await curtainSeen(page)).toBe(false)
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
