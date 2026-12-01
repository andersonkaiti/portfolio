'use client'

import type { MouseEvent, ReactNode } from 'react'
import type { TitleMorphPage } from './title-morph'
import { beginTitleMorph } from './title-morph-state'

const HOLD = 2000

export function TitleMorphSource({
  page,
  children,
}: {
  page: TitleMorphPage
  children: ReactNode
}) {
  const name = (event: MouseEvent<HTMLSpanElement>) => {
    const target = event.currentTarget.firstElementChild

    if (!(target instanceof HTMLElement)) {
      return
    }

    target.style.setProperty('view-transition-name', `page-title-${page}`)
    target.style.setProperty('view-transition-class', 'title-morph')
    beginTitleMorph()

    window.setTimeout(() => {
      target.style.removeProperty('view-transition-name')
      target.style.removeProperty('view-transition-class')
    }, HOLD)
  }

  return (
    <span
      className="contents"
      data-title-morph-source={page}
      onClickCapture={name}
    >
      {children}
    </span>
  )
}
