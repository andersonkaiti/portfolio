'use client'

import { useEffect, useRef } from 'react'

export type HubSource = 'lcp' | 'inp' | 'hub'
export type HubTrace = { id: number; from: HubSource }

export const TRACE = {
  inDelay: 100,
  inDur: 500,
  hubDur: 500,
  outDur: 450,
  hold: 900,
} as const

export function timeline(from: HubSource) {
  const hub = from === 'hub' ? 0 : TRACE.inDelay + TRACE.inDur + 50
  const out = hub + TRACE.hubDur
  const pulse = out + TRACE.outDur
  return { hub, out, pulse, total: pulse + TRACE.hold }
}

const COLS = 18
const ROWS = 13
const TRANSITION = 520

const LETTER_A = [
  '...#...',
  '..#.#..',
  '.#...#.',
  '#.....#',
  '#######',
  '#.....#',
  '#.....#',
  '#.....#',
  '#.....#',
]
const LETTER_K = [
  '#...#',
  '#..#.',
  '#.#..',
  '##...',
  '#....',
  '##...',
  '#.#..',
  '#..#.',
  '#...#',
]

const at = (c: number, r: number) => r * COLS + c

function bitmap(rows: string[], ox: number, oy: number) {
  const out: number[] = []
  rows.forEach((line, r) => {
    for (let c = 0; c < line.length; c++) {
      if (line[c] === '#') out.push(at(ox + c, oy + r))
    }
  })
  return out
}

function range(from: number, to: number, r: number) {
  const out: number[] = []
  for (let c = from; c <= to; c++) out.push(at(c, r))
  return out
}

const STEM = range(1, 7, 6)
const UPPER = [at(8, 5), at(9, 4), at(10, 3), ...range(11, 16, 3)]
const LOWER = [at(8, 7), at(9, 8), at(10, 9), ...range(11, 16, 9)]
const JUNCTION = STEM.length

const MARK = new Set([...bitmap(LETTER_A, 2, 2), ...bitmap(LETTER_K, 10, 2)])
const ROUTE = new Set([...STEM, ...UPPER, ...LOWER])
const ENDS = new Set([at(1, 6), at(16, 3), at(16, 9)])
const PATH = [...STEM, ...UPPER]

function seeded(n: number) {
  let s = 1337
  return Array.from({ length: n }, () => {
    s = (s * 16807) % 2147483647
    return s / 2147483647
  })
}

const SIZE = COLS * ROWS
const DELAY = seeded(SIZE)
const JITTER_X = seeded(SIZE + 7).slice(7)
const JITTER_Y = seeded(SIZE + 13).slice(13)

const clamp = (v: number) => Math.min(1, Math.max(0, v))

interface HubFaceProps {
  active: boolean
  trace: HubTrace | null
  reduced: boolean
  className?: string
}

interface Engine {
  setActive: (active: boolean) => void
  run: (trace: HubTrace) => void
}

export function HubFace({ active, trace, reduced, className }: HubFaceProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  const engine = useRef<Engine | null>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return

    let glyph: 'mark' | 'route' = 'mark'
    let previous: 'mark' | 'route' = 'mark'
    let startedAt = -1e9
    let packet: { start: number } | null = null
    let raf = 0

    const set = (name: 'mark' | 'route') => (name === 'mark' ? MARK : ROUTE)

    const draw = (now: number) => {
      const w = canvas.width
      const cell = w / COLS
      const oy = (canvas.height - cell * ROWS) / 2
      const style = getComputedStyle(canvas)
      const fg = style.getPropertyValue('--hub-line').trim() || '#fff'
      const lime = style.getPropertyValue('--primary').trim() || '#c8f169'
      const radius = cell * 0.3
      const t = reduced ? 1 : clamp((now - startedAt) / TRANSITION)
      const from = set(previous)
      const to = set(glyph)

      ctx.clearRect(0, 0, w, canvas.height)

      for (let i = 0; i < SIZE; i++) {
        const inFrom = from.has(i)
        const inTo = to.has(i)
        if (!inFrom && !inTo) continue

        const p = clamp((t - (DELAY[i] ?? 0) * 0.5) / 0.5)
        const e = 1 - (1 - p) ** 3
        const alpha = inFrom && inTo ? 1 : inTo ? e : 1 - e
        const spread = inFrom === inTo ? 0 : Math.sin(Math.PI * e) * cell * 1.8
        const x =
          ((i % COLS) + 0.5) * cell + ((JITTER_X[i] ?? 0.5) - 0.5) * 2 * spread
        const y =
          Math.floor(i / COLS) * cell +
          cell / 2 +
          oy +
          ((JITTER_Y[i] ?? 0.5) - 0.5) * 2 * spread
        const isRoute = (inTo ? to : from) === ROUTE

        ctx.globalAlpha = alpha * (isRoute ? 1 : 0.88)
        ctx.fillStyle = isRoute ? lime : fg
        ctx.beginPath()
        ctx.arc(x, y, ENDS.has(i) && isRoute ? radius * 1.7 : radius, 0, 7)
        ctx.fill()
      }

      if (packet && !reduced && now >= packet.start) {
        const path = PATH
        const q = clamp((now - packet.start) / TRACE.hubDur)
        const head = Math.round(q * (path.length - 1))
        const fade = 1 - clamp((now - packet.start - TRACE.hubDur) / 160)

        for (let k = 0; k < 6; k++) {
          const index = head - k
          const cellIndex = path[index]
          if (cellIndex === undefined) continue
          ctx.globalAlpha = (1 - k * 0.17) * fade
          ctx.fillStyle = index >= JUNCTION ? lime : fg
          ctx.shadowColor = ctx.fillStyle
          ctx.shadowBlur = k === 0 ? cell * 2 : 0
          ctx.beginPath()
          ctx.arc(
            ((cellIndex % COLS) + 0.5) * cell,
            Math.floor(cellIndex / COLS) * cell + cell / 2 + oy,
            radius * (1.9 - k * 0.14),
            0,
            7,
          )
          ctx.fill()
        }
        ctx.shadowBlur = 0
      }

      ctx.globalAlpha = 1

      const busy =
        now - startedAt < TRANSITION ||
        (packet !== null && now < packet.start + TRACE.hubDur + 200)

      raf = busy ? requestAnimationFrame(frame) : 0
    }

    const frame = (now: number) => draw(now)

    const kick = () => {
      if (!raf && canvas.clientWidth) raf = requestAnimationFrame(frame)
    }

    const fit = () => {
      const dpr = window.devicePixelRatio || 1
      const size = Math.round(canvas.getBoundingClientRect().width * dpr)
      if (size > 0 && canvas.width !== size) {
        canvas.width = size
        canvas.height = size
      }
      kick()
    }

    engine.current = {
      setActive(next) {
        const target = next ? 'route' : 'mark'
        if (target === glyph) return
        previous = glyph
        glyph = target
        startedAt = performance.now()
        kick()
      },
      run(next) {
        packet = { start: performance.now() + timeline(next.from).hub }
        kick()
      },
    }

    const resize = new ResizeObserver(fit)
    resize.observe(canvas)
    const theme = new MutationObserver(kick)
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    fit()

    return () => {
      cancelAnimationFrame(raf)
      resize.disconnect()
      theme.disconnect()
      engine.current = null
    }
  }, [reduced])

  useEffect(() => {
    engine.current?.setActive(active)
  }, [active])

  useEffect(() => {
    if (trace) engine.current?.run(trace)
  }, [trace])

  return <canvas ref={ref} className={className} />
}
