import { Hub } from '@lucasmarkes/hairline/react'
import { cn } from 'cn'
import { FIGURE_THEME, SKELETON_THEME } from './figure-theme'

interface HubDecoProps {
  className?: string
  skeleton?: boolean
}

export function HubDeco({ className, skeleton = false }: HubDecoProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(skeleton && 'ak-skeleton-figure', className)}
    >
      <Hub
        aria-hidden="true"
        tabIndex={-1}
        style={skeleton ? SKELETON_THEME : FIGURE_THEME}
      />
    </div>
  )
}
