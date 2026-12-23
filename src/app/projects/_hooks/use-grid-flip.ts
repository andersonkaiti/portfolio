import { useLayoutEffect, useRef } from 'react'

const EASING = 'cubic-bezier(0.22, 1, 0.36, 1)'

interface Snapshot {
  width: number
  spots: Map<Element, { x: number; y: number }>
}

export function useGridFlip(order: string) {
  const ref = useRef<HTMLDivElement>(null)
  const previous = useRef<Snapshot | null>(null)

  // biome-ignore lint/correctness/useExhaustiveDependencies: the order is what moves the cards
  useLayoutEffect(() => {
    const grid = ref.current

    if (!grid) {
      return
    }

    const before = previous.current
    const top = grid.getBoundingClientRect().top
    const width = grid.offsetWidth
    const spots: Snapshot['spots'] = new Map()

    for (const card of grid.children) {
      if (card instanceof HTMLElement) {
        spots.set(card, { x: card.offsetLeft, y: card.offsetTop })
      }
    }

    previous.current = { width, spots }

    if (
      !before ||
      before.width !== width ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const base = grid.offsetTop

    for (const [card, spot] of spots) {
      if (top + spot.y - base > window.innerHeight) {
        continue
      }

      const from = before.spots.get(card)

      if (!from) {
        card.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 250,
          easing: 'ease-out',
        })
      } else if (from.x !== spot.x || from.y !== spot.y) {
        card.animate(
          [
            {
              transform: `translate(${from.x - spot.x}px, ${from.y - spot.y}px)`,
            },
            { transform: 'none' },
          ],
          { duration: 380, easing: EASING },
        )
      }
    }
  }, [order])

  return ref
}
