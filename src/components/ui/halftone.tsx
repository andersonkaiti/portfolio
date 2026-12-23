'use client'

import { useEffect, useRef } from 'react'

type Spot = readonly [
  rx: number,
  ry: number,
  cx: number,
  cy: number,
  solid: number,
  clear: number,
]

const COARSE: readonly Spot[] = [
  [0.3, 0.46, 0.1, 0.86, 0.2, 0.72],
  [0.24, 0.34, 0.36, 1, 0.2, 0.72],
  [0.32, 0.48, 0.68, 0.94, 0.2, 0.72],
  [0.22, 0.38, 0.94, 0.62, 0.2, 0.72],
  [0.18, 0.24, 0.82, 0.08, 0.2, 0.72],
]

const FINE: readonly Spot[] = [
  [0.14, 0.26, 0.1, 0.88, 0.1, 0.7],
  [0.12, 0.2, 0.36, 1, 0.1, 0.7],
  [0.16, 0.28, 0.68, 0.96, 0.1, 0.7],
  [0.1, 0.22, 0.94, 0.64, 0.1, 0.7],
]

const LAYERS = [
  { blobs: COARSE, step: 14, radius: 1.3 },
  { blobs: FINE, step: 7, radius: 1 },
] as const

const SHADES = 16
const MAX_RATIO = 1.5
const SLICE_MS = 3

const clamp = (value: number) => Math.min(1, Math.max(0, value))

function coverage(blobs: readonly Spot[], x: number, y: number) {
  let gap = 1

  for (const [rx, ry, cx, cy, solid, clear] of blobs) {
    const distance = Math.hypot((x - cx) / rx, (y - cy) / ry)
    gap *= clamp((distance - solid) / (clear - solid))
  }

  return 1 - gap
}

function* paint(target: HTMLElement, faded: boolean) {
  const width = target.offsetWidth
  const height = target.offsetHeight
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')

  if (!(ctx && width && height)) {
    return null
  }

  const ratio = Math.min(window.devicePixelRatio || 1, MAX_RATIO)
  canvas.width = Math.round(width * ratio)
  canvas.height = Math.round(height * ratio)
  ctx.scale(ratio, ratio)

  const style = getComputedStyle(target)
  const rgb = style.getPropertyValue('--dot-rgb').trim() || '42 58 18'
  const strength = Number(style.getPropertyValue('--dot-a')) || 0.5
  ctx.fillStyle = `rgb(${rgb})`

  for (const { blobs, step, radius } of LAYERS) {
    for (let y = step / 2; y < height; y += step) {
      const v = y / height
      const edge = faded ? Math.min(clamp(v / 0.22), clamp((1 - v) / 0.22)) : 1
      const shades = new Map<number, Path2D>()

      for (let x = step / 2; x < width; x += step) {
        const shade = Math.round(coverage(blobs, x / width, v) * edge * SHADES)

        if (shade > 0) {
          const path = shades.get(shade) ?? new Path2D()
          path.moveTo(x + radius, y)
          path.arc(x, y, radius, 0, Math.PI * 2)
          shades.set(shade, path)
        }
      }

      for (const [shade, path] of shades) {
        ctx.globalAlpha = (shade / SHADES) * strength
        ctx.fill(path)
      }

      yield
    }
  }

  return canvas
}

const whenIdle = (work: () => void) =>
  window.requestIdleCallback
    ? window.requestIdleCallback(work)
    : window.setTimeout(work, 50)

const cancelIdle = (id: number) =>
  window.cancelIdleCallback
    ? window.cancelIdleCallback(id)
    : window.clearTimeout(id)

export function Halftone({ faded = false }: { faded?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)

  useEffect(() => {
    const target = ref.current

    if (!target) {
      return
    }

    let url = ''
    let idle = 0
    let ticket = 0

    const show = (blob: Blob | null, current: number) => {
      if (!blob || current !== ticket) {
        return
      }

      const previous = url
      url = URL.createObjectURL(blob)
      target.style.backgroundImage = `url(${url})`
      target.setAttribute('data-ready', '')

      if (previous) {
        URL.revokeObjectURL(previous)
      }
    }

    const draw = () => {
      cancelIdle(idle)
      const current = ++ticket

      if (document.documentElement.hasAttribute('data-theme-switching')) {
        return
      }

      const steps = paint(target, faded)

      const work = () => {
        const end = performance.now() + SLICE_MS
        let step = steps.next()

        while (!step.done && performance.now() < end) {
          step = steps.next()
        }

        if (step.done) {
          step.value?.toBlob((blob) => show(blob, current))
          return
        }

        idle = whenIdle(work)
      }

      idle = whenIdle(work)
    }

    const resize = new ResizeObserver(draw)
    const theme = new MutationObserver(draw)

    resize.observe(target)
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme-switching'],
    })

    return () => {
      ticket++
      resize.disconnect()
      theme.disconnect()
      cancelIdle(idle)

      if (url) {
        URL.revokeObjectURL(url)
      }
    }
  }, [faded])

  return <span aria-hidden="true" className="ak-halftone" ref={ref} />
}
