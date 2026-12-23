import { cn } from 'cn'
import Link from 'next/link'
import type { ReactNode } from 'react'

interface LinkPreviewProps {
  children: ReactNode
  url: string
  className?: string
}

export function LinkPreview({ children, url, className }: LinkPreviewProps) {
  return (
    <Link className={cn('text-black dark:text-white', className)} href={url}>
      {children}
    </Link>
  )
}
