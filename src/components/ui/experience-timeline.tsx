'use client'

import { cn } from 'cn'
import { type ReactNode, useEffect, useRef } from 'react'

const READ_LINE = 0.6

interface ExperienceTimelineProps {
  children: ReactNode
  className?: string
}

export function ExperienceTimeline({
  children,
  className,
}: ExperienceTimelineProps) {
  const root = useRef<HTMLDivElement>(null)
  const track = useRef<HTMLSpanElement>(null)
  const fill = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const container = root.current

    if (!container) {
      return
    }

    let frame = 0

    const update = () => {
      frame = 0
      const stops = [
        ...container.querySelectorAll<HTMLElement>('[data-timeline-stop]'),
      ]

      if (stops.length === 0) {
        return
      }

      const top = container.getBoundingClientRect().top
      const centers = stops.map((stop) => {
        const box = stop.getBoundingClientRect()
        return box.top + box.height / 2 - top
      })
      const first = centers[0] ?? 0
      const last = centers.at(-1) ?? first
      const reached = window.innerHeight * READ_LINE - top
      const progress = Math.min(Math.max(reached - first, 0), last - first)

      if (track.current) {
        track.current.style.top = `${first}px`
        track.current.style.height = `${last - first}px`
      }

      if (fill.current) {
        fill.current.style.top = `${first}px`
        fill.current.style.height = `${progress}px`
      }

      stops.forEach((stop, index) => {
        stop.toggleAttribute('data-reached', reached >= (centers[index] ?? 0))
      })
    }

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [])

  return (
    <div ref={root} className={cn('relative pl-9', className)}>
      <span
        ref={track}
        aria-hidden="true"
        className="absolute left-[5px] border-l border-dashed border-dash/60"
      />
      <span
        ref={fill}
        aria-hidden="true"
        className="absolute left-[5px] w-px bg-primary"
      />
      {children}
    </div>
  )
}
