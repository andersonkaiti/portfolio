'use client'

import { cn } from 'cn'
import { useReducedMotion } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

interface Link {
  id: number
  d: string
  from: [number, number]
  to: [number, number]
}

function measure(box: HTMLElement): { links: Link[]; size: [number, number] } {
  const origin = box.getBoundingClientRect()
  const center = box
    .querySelector<HTMLElement>('[data-pain-center]')
    ?.getBoundingClientRect()

  if (!center || window.innerWidth < 1024) {
    return { links: [], size: [origin.width, origin.height] }
  }

  const hubY = center.top - origin.top + center.height / 2
  const links: Link[] = []

  const cards = box.querySelectorAll<HTMLElement>('[data-pain-card]')

  for (const [id, card] of [...cards].entries()) {
    const rect = card.getBoundingClientRect()
    const left = rect.right <= center.left
    const sx = (left ? rect.right : rect.left) - origin.left
    const sy = rect.top - origin.top + rect.height / 2
    const ex =
      (left ? center.left : center.right) - origin.left + (left ? -20 : 20)
    const mx = sx + (ex - sx) / 2

    links.push({
      id,
      d: `M${sx} ${sy} C${mx} ${sy} ${mx} ${hubY} ${ex} ${hubY}`,
      from: [sx, sy],
      to: [ex, hubY],
    })
  }

  return { links, size: [origin.width, origin.height] }
}

export function PainLinks() {
  const ref = useRef<SVGSVGElement>(null)
  const reduce = useReducedMotion()
  const [hover, setHover] = useState(-1)
  const [state, setState] = useState<ReturnType<typeof measure>>({
    links: [],
    size: [0, 0],
  })

  useEffect(() => {
    const svg = ref.current
    const box = svg?.parentElement

    if (!(svg && box)) {
      return
    }

    const update = () => setState(measure(box))
    update()

    const observer = new ResizeObserver(update)
    observer.observe(box)

    const cards = [...box.querySelectorAll<HTMLElement>('[data-pain-card]')]
    const stops: (() => void)[] = []

    for (const [id, card] of cards.entries()) {
      observer.observe(card)
      const enter = () => setHover(id)
      const leave = () => setHover(-1)
      card.addEventListener('pointerenter', enter)
      card.addEventListener('pointerleave', leave)
      stops.push(() => {
        card.removeEventListener('pointerenter', enter)
        card.removeEventListener('pointerleave', leave)
      })
    }

    const visible = new IntersectionObserver(([entry]) => {
      const on = Boolean(entry?.isIntersecting)
      box.toggleAttribute('data-live', on)

      if (on) {
        box.setAttribute('data-marked', '')
      }

      if (on) {
        svg.unpauseAnimations?.()
      } else {
        svg.pauseAnimations?.()
      }
    })
    visible.observe(box)

    return () => {
      observer.disconnect()
      visible.disconnect()

      for (const stop of stops) {
        stop()
      }
    }
  }, [])

  const [width, height] = state.size
  const hubs = new Map<string, [number, number]>()

  for (const link of state.links) {
    hubs.set(link.to.join(','), link.to)
  }

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      width={width}
      height={height}
      className="pointer-events-none absolute inset-0 hidden text-[rgb(var(--edge)/0.4)] lg:block"
    >
      {state.links.map((link) => {
        const on = hover === link.id

        return (
          <g
            key={link.id}
            className={cn(
              'transition-colors duration-300',
              on && 'text-[rgb(var(--edge)/0.9)]',
            )}
          >
            <path
              d={link.d}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.25"
              className="ak-flow-dash"
            />
            <circle
              cx={link.from[0]}
              cy={link.from[1]}
              r="3"
              fill="currentColor"
            />
            {!reduce && (
              <circle r="2.4" fill="var(--primary)">
                <animateMotion
                  dur={`${on ? 1.2 : 2.6 + (link.id % 3) * 0.5}s`}
                  begin={`${link.id * 0.4}s`}
                  repeatCount="indefinite"
                  path={link.d}
                />
              </circle>
            )}
          </g>
        )
      })}

      {[...hubs.values()].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <circle cx={x} cy={y} r="3.4" fill="currentColor" />
          {!reduce && (
            <circle
              cx={x}
              cy={y}
              r="7"
              fill="none"
              stroke="var(--primary)"
              strokeWidth="1.2"
              className="ak-hub-ring"
            />
          )}
        </g>
      ))}
    </svg>
  )
}
