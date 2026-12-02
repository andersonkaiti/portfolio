const HOLD = 2000
const WAIT = 10000

let release = 0
let returning: string | null = null
let traversing = false

function root() {
  return document.documentElement
}

function visibleTitle() {
  for (const element of document.querySelectorAll<HTMLElement>(
    '[data-title-morph]',
  )) {
    if (element.checkVisibility()) {
      return element.dataset.titleMorph ?? null
    }
  }

  return null
}

let source: HTMLElement | null = null

function releaseTitleMorph() {
  window.clearTimeout(release)
  root().removeAttribute('data-title-morphing')
  root().removeAttribute('data-title-return')
  source?.style.removeProperty('view-transition-name')
  source?.style.removeProperty('view-transition-class')
  source = null
}

export function nameTitleSource(target: HTMLElement, page: string) {
  source?.style.removeProperty('view-transition-name')
  source?.style.removeProperty('view-transition-class')
  source = target
  target.style.setProperty('view-transition-name', `page-title-${page}`)
  target.style.setProperty('view-transition-class', 'title-morph')
}

function holdTitleMorph(ms: number) {
  window.clearTimeout(release)
  release = window.setTimeout(releaseTitleMorph, ms)
}

export function beginTitleMorph() {
  root().setAttribute('data-title-morphing', '')
  holdTitleMorph(WAIT)
}

export function markTitleReturn(page: string) {
  returning = page
  root().setAttribute('data-title-return', page)
  beginTitleMorph()
}

export function takeTitleReturn() {
  const page = returning
  returning = null
  return page
}

export function takeTraversal() {
  const value = traversing
  traversing = false
  return value
}

const SCROLL_KEYS = new Set([
  'ArrowDown',
  'ArrowUp',
  'PageDown',
  'PageUp',
  'Home',
  'End',
  ' ',
])

let active: ViewTransition | null = null

function settleForScroll() {
  if (root().hasAttribute('data-title-morphing')) {
    releaseTitleMorph()
  }

  active?.skipTransition()
}

if (typeof window !== 'undefined') {
  const start = document.startViewTransition?.bind(document)

  if (start) {
    document.startViewTransition = ((
      ...args: Parameters<typeof document.startViewTransition>
    ) => {
      const transition = start(...args)
      active = transition

      if (root().hasAttribute('data-title-morphing')) {
        holdTitleMorph(HOLD)
      }

      transition.finished.finally(() => {
        if (active === transition) {
          active = null
        }
      })
      return transition
    }) as typeof document.startViewTransition
  }

  window.addEventListener('wheel', settleForScroll, { passive: true })
  window.addEventListener('touchmove', settleForScroll, { passive: true })
  window.addEventListener(
    'pointerdown',
    () => {
      active?.skipTransition()
    },
    { passive: true, capture: true },
  )
  window.addEventListener('keydown', (event) => {
    if (SCROLL_KEYS.has(event.key)) {
      settleForScroll()
    }
  })

  window.addEventListener('popstate', () => {
    traversing = true
    const page = visibleTitle()

    if (page) {
      markTitleReturn(page)
    }
  })
}
