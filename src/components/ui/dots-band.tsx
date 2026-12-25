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
    <div className={cn('dots-host', flip && 'dots-flip', soft && 'dots-soft')}>
      <Halftone faded />
      {children}
    </div>
  )
}
