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
          () => document.querySelector('[data-nav-sentinel]') !== null,
        ),
      POLL,
    )
    .toBe(true)
}

async function trackTransitions(page: Page) {
  await page.addInitScript(() => {
    const seen: string[] = []
    const start = document.startViewTransition?.bind(document)
    Object.assign(window, { vtSeen: seen })
    if (!start) return
    document.startViewTransition = ((arg: StartViewTransitionOptions) => {
      const transition = start(arg)
      transition.ready
        .then(() => {
          for (const animation of document.getAnimations()) {
            const pseudo = (animation.effect as KeyframeEffect | null)
              ?.pseudoElement
            if (pseudo) seen.push(pseudo)
          }
        })
        .catch(() => {})
      return transition
    }) as typeof document.startViewTransition
  })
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

  test('keeps the title flying when the navigation is slower than the hold', async ({
    page,
  }) => {
    await trackTransitions(page)
    await page.route(
      (url) => url.pathname === '/projects',
      async (route) => {
        await new Promise((resolve) => setTimeout(resolve, 2500))
        await route.continue()
      },
    )

    await page.goto('/')
    await ready(page)
    await page.evaluate(() => {
      ;(window as unknown as { vtSeen: string[] }).vtSeen.length = 0
    })
    const viewAll = page.locator('main a[href="/projects"]').first()
    await viewAll.scrollIntoViewIfNeeded()
    await page.waitForLoadState('networkidle')
    await viewAll.click()
    await expect
      .poll(settledOn(page, '/projects'), { timeout: 20_000 })
      .toBe(true)
    await expect
      .poll(
        async () =>
          (
            await page.evaluate(
              () => (window as unknown as { vtSeen: string[] }).vtSeen,
            )
          ).join(' '),
        POLL,
      )
      .toMatch(/view-transition-group\(page-title-projects\)/)
  })

  test('crossfades pages, flies the clicked link into the title, keeps the navbar still', async ({
    page,
  }) => {
    await trackTransitions(page)
    const seen = () =>
      page.evaluate(() => (window as unknown as { vtSeen: string[] }).vtSeen)

    await page.goto('/')
    await ready(page)
    await page.evaluate(() => {
      ;(window as unknown as { vtSeen: string[] }).vtSeen.length = 0
    })
    const viewAll = page.locator('main a[href="/projects"]').first()
    const prefetched = page.waitForResponse(
      (response) =>
        new URL(response.url()).pathname === '/projects' &&
        'rsc' in response.request().headers(),
      POLL,
    )
    await viewAll.scrollIntoViewIfNeeded()
    await expect
      .poll(
        () =>
          page.evaluate(() => {
            const source = document.querySelector(
              'main [data-title-morph-source="projects"]',
            )
            const key = source
              ? Object.keys(source).find((name) =>
                  name.startsWith('__reactProps$'),
                )
              : undefined
            const props = key
              ? (
                  source as unknown as Record<
                    string,
                    { onClickCapture?: unknown }
                  >
                )[key]
              : undefined
            return typeof props?.onClickCapture === 'function'
          }),
        POLL,
      )
      .toBe(true)
    await prefetched
    await page.waitForLoadState('networkidle')
    await viewAll.click()
    await expect.poll(settledOn(page, '/projects'), POLL).toBe(true)
    await expect
      .poll(async () => (await seen()).join(' '), POLL)
      .toMatch(/view-transition-new\(_t_/)
    expect((await seen()).join(' ')).toMatch(
      /view-transition-group\(page-title-projects\)/,
    )

    await page.evaluate(() => {
      ;(window as unknown as { vtSeen: string[] }).vtSeen.length = 0
    })
    await page.locator('main a[href="/"]').first().click()
    await expect.poll(settledOn(page, '/'), POLL).toBe(true)
    await expect
      .poll(async () => (await seen()).join(' '), POLL)
      .toMatch(/view-transition-group\(page-title-projects\)/)
    expect((await seen()).join(' ')).not.toMatch(
      /view-transition-(old|new)\(site-nav\)/,
    )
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
        const clip = getComputedStyle(
          document.querySelector('#contact') as HTMLElement,
        ).clipPath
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
