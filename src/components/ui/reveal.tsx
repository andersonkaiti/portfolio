'use client'

import { useInstantArrival } from '@hooks/use-instant-arrival'
import { cn } from 'cn'
import {
  type CSSProperties,
  type ReactNode,
  type RefObject,
  useEffect,
  useRef,
} from 'react'

interface RevealProps {
  delay?: number
  solid?: boolean
  className?: string
  children?: ReactNode
}

let shared: IntersectionObserver | null = null

function getObserver() {
  shared ??= new IntersectionObserver(
    (entries, observer) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.setAttribute('data-shown', '')
          observer.unobserve(entry.target)
        }
      }
    },
    { rootMargin: '0px 0px -50px 0px', threshold: 0.1 },
  )

  return shared
}

function useReveal(ref: RefObject<HTMLElement | null>, instant: boolean) {
  useEffect(() => {
    const element = ref.current

    if (!element || instant) {
      return
    }

    const observer = getObserver()
    observer.observe(element)

    return () => observer.unobserve(element)
  }, [ref, instant])
}

export function Reveal({ delay = 0, solid, className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null)
  const instant = useInstantArrival()
  useReveal(ref, instant)

  const content = (
    <div
      className={cn('ak-reveal', solid ? 'h-full' : className)}
      data-shown={instant ? 'instant' : undefined}
      ref={ref}
      style={{ '--d': delay } as CSSProperties}
    >
      {children}
    </div>
  )

  return solid ? (
    <div className={cn('bg-background', className)}>{content}</div>
  ) : (
    content
  )
}
