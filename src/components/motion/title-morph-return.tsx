'use client'

import type { ReactNode } from 'react'
import type { TitleMorphPage } from './title-morph'
import { markTitleReturn } from './title-morph-state'

export function TitleMorphReturn({
  page,
  children,
}: {
  page: TitleMorphPage
  children: ReactNode
}) {
  return (
    <span className="contents" onClickCapture={() => markTitleReturn(page)}>
      {children}
    </span>
  )
}
