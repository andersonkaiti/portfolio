'use client'

import { useDotArt } from '@hooks/use-dot-art'
import { cn } from 'cn'
import type { StaticImageData } from 'next/image'

export function Particles({
  art,
  className,
}: {
  art: StaticImageData
  className?: string
}) {
  const ref = useDotArt<HTMLSpanElement>(art, 1)

  return (
    <span ref={ref} aria-hidden="true" className={cn('particles', className)}>
      <canvas />
    </span>
  )
}
