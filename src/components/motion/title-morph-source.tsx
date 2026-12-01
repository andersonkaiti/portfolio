'use client'

import type { MouseEvent, ReactNode } from 'react'
import type { TitleMorphPage } from './title-morph'
import { beginTitleMorph, nameTitleSource } from './title-morph-state'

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

    nameTitleSource(target, page)
    beginTitleMorph()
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
