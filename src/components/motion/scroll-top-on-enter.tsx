'use client'

import { useLayoutEffect } from 'react'
import { takeTitleReturn, takeTraversal } from './title-morph-state'

let hydrated = false

export function ScrollTopOnEnter() {
  useLayoutEffect(() => {
    if (!hydrated) {
      hydrated = true
      return
    }

    const traversed = takeTraversal()
    const returning = takeTitleReturn()

    if (returning) {
      const target = document.querySelector<HTMLElement>(
        `[data-title-morph-source="${returning}"] > *`,
      )

      if (target?.checkVisibility()) {
        target.scrollIntoView({ block: 'center', behavior: 'instant' })
        return
      }
    }

    if (traversed || window.location.hash) {
      return
    }

    window.scrollTo({ top: 0, left: 0, behavior: 'instant' })
  }, [])

  return null
}
