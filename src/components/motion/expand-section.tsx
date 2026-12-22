import { cn } from 'cn'
import type { ReactNode } from 'react'

interface ExpandSectionProps {
  id?: string
  className?: string
  children: ReactNode
}

export function ExpandSection({ id, className, children }: ExpandSectionProps) {
  return (
    <section id={id} className={cn('ak-expand', className)}>
      {children}
    </section>
  )
}
