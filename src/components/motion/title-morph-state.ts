const HOLD = 2000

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

export function beginTitleMorph() {
  root().setAttribute('data-title-morphing', '')
  window.clearTimeout(release)
  release = window.setTimeout(() => {
    root().removeAttribute('data-title-morphing')
    root().removeAttribute('data-title-return')
  }, HOLD)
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

if (typeof window !== 'undefined') {
  window.addEventListener('popstate', () => {
    traversing = true
    const page = visibleTitle()

    if (page) {
      markTitleReturn(page)
    }
  })
}
