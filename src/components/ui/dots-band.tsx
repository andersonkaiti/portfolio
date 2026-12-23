import { cn } from 'cn'
import type { ReactNode } from 'react'
import { Halftone } from './halftone'

export function DotsBand({
  flip,
  soft,
  children,
}: {
  flip?: boolean
  soft?: boolean
  children: ReactNode
}) {
  return (
    <div className={cn('ak-dots-host', flip && 'ak-flip', soft && 'ak-soft')}>
      <Halftone faded />
      {children}
    </div>
  )
}
