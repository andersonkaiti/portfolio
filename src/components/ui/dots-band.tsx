import { cn } from 'cn'
import type { ReactNode } from 'react'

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
      <span aria-hidden="true" className="ak-halftone" />
      <div className="relative">{children}</div>
    </div>
  )
}
