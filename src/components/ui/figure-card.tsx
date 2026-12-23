'use client'

import { cn } from 'cn'
import { type ReactNode, useCallback, useEffect, useRef } from 'react'

const INTENT_MS = 120
const PLAY_MS = 2200

export function FigureCard({
  className,
  children,
}: {
  className?: string
  children: ReactNode
}) {
  const ref = useRef<HTMLDivElement>(null)
  const intent = useRef(0)
  const playing = useRef(0)

  const play = useCallback(() => {
    const card = ref.current

    if (!card || playing.current) {
      return
    }

    card.setAttribute('data-play', '')
    playing.current = window.setTimeout(() => {
      card.removeAttribute('data-play')
      playing.current = 0
    }, PLAY_MS)
  }, [])

  useEffect(() => {
    const figure = ref.current?.firstElementChild
    let observer: IntersectionObserver | undefined

    if (figure && window.matchMedia('(hover: none)').matches) {
      observer = new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            observer?.disconnect()
            play()
          }
        },
        { threshold: 0.7 },
      )
      observer.observe(figure)
    }

    return () => {
      observer?.disconnect()
      window.clearTimeout(intent.current)
      window.clearTimeout(playing.current)
      playing.current = 0
    }
  }, [play])

  return (
    <div
      className={cn('ak-dotcell ak-figure', className)}
      data-still
      onPointerMove={(event) => {
        const moved = event.movementX !== 0 || event.movementY !== 0

        if (event.pointerType === 'mouse' && moved && !intent.current) {
          intent.current = window.setTimeout(play, INTENT_MS)
        }
      }}
      onPointerLeave={() => {
        window.clearTimeout(intent.current)
        intent.current = 0
      }}
      onPointerUp={(event) => {
        if (event.pointerType !== 'mouse') {
          play()
        }
      }}
      ref={ref}
    >
      {children}
    </div>
  )
}
