import { cloneElement, isValidElement, type ReactElement } from 'react'

export type TitleMorphPage = 'projects' | 'about' | 'contact' | 'privacy'

export function TitleMorph({
  page,
  children,
}: {
  page: TitleMorphPage
  children: ReactElement<{ 'data-title-morph'?: string }>
}) {
  if (!isValidElement(children)) {
    return children
  }

  return cloneElement(children, { 'data-title-morph': page })
}
