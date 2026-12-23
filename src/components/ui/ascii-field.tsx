'use client'

import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { useEffect, useRef } from 'react'

const RAMP = ' .:-=+*#'
const TOP = RAMP.length - 3
const CELL_W = 12
const CELL_H = 20
const FONT = 12
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5]

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

const smooth = (edge0: number, edge1: number, value: number) => {
  const t = clamp((value - edge0) / (edge1 - edge0))
  return t * t * (3 - 2 * t)
}

function field(x: number, y: number) {
  const u = x * 0.05
  const v = y * 0.085
  const wu = u + 0.55 * Math.sin(v * 1.3 + 0.7)
  const wv = v + 0.45 * Math.sin(u * 1.1 + 2.1)
  const wave =
    0.55 * Math.sin(wu * 2.2 + Math.sin(wv * 1.4) * 1.7) +
    0.3 * Math.sin((wu + wv) * 1.6 + 1.2) +
    0.15 * Math.sin(wv * 3.1 - wu * 0.9)

  return smooth(0.18, 0.92, 0.5 + 0.5 * wave)
}

function fade(x: number, y: number) {
  const distance = Math.hypot((x - 0.5) / 0.52, (y - 0.34) / 0.5)
  const hollow = clamp((distance - 0.22) / 0.7)
  const band = Math.min(clamp(y / 0.16), clamp((0.72 - y) / 0.4))

  return hollow * band
}

export function AsciiField({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const target = ref.current
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (!(target && ctx)) {
      return
    }

    let url = ''
    let pending = 0

    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let ink = ''
    let font = ''

    const readStyle = () => {
      const style = getComputedStyle(target)
      ink = style.color
      font = `${FONT}px ${style.fontFamily}`
    }

    const draw = () => {
      ctx.clearRect(0, 0, width, height)
      ctx.font = font
      ctx.textBaseline = 'top'
      ctx.fillStyle = ink

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const threshold = ((BAYER[(y % 4) * 4 + (x % 4)] ?? 0) + 0.5) / 16
          const level = clamp(Math.floor(field(x, y) * TOP + threshold), 0, TOP)

          if (level === 0) {
            continue
          }

          const alpha = fade(
            ((x + 0.3) * CELL_W) / width,
            ((y + 0.3) * CELL_H) / height,
          )

          if (alpha < 0.01) {
            continue
          }

          ctx.globalAlpha = (0.22 + level * 0.09) * alpha
          ctx.fillText(RAMP.charAt(level), x * CELL_W, y * CELL_H)
        }
      }

      ctx.globalAlpha = 1

      const ticket = ++pending
      canvas.toBlob((blob) => {
        if (!blob || ticket !== pending) {
          return
        }

        const next = URL.createObjectURL(blob)
        target.style.backgroundImage = `url(${next})`
        target.setAttribute('data-ready', '')
        if (url) {
          URL.revokeObjectURL(url)
        }
        url = next
      })
    }

    const resize = () => {
      const rect = target.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      cols = Math.ceil(width / CELL_W)
      rows = Math.ceil(height / CELL_H)
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      readStyle()
      draw()
    }

    let idle = 0

    const schedule = () => {
      if (
        idle ||
        document.documentElement.hasAttribute('data-theme-switching')
      ) {
        return
      }

      const run = () => {
        idle = 0
        resize()
      }

      idle = window.requestIdleCallback
        ? window.requestIdleCallback(run, { timeout: 800 })
        : window.setTimeout(run, 100)
    }

    const resizeObserver = new ResizeObserver(schedule)
    resizeObserver.observe(target)

    const theme = new MutationObserver(schedule)
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme-switching'],
    })

    return () => {
      pending++
      if (window.cancelIdleCallback) {
        window.cancelIdleCallback(idle)
      } else {
        window.clearTimeout(idle)
      }
      resizeObserver.disconnect()
      theme.disconnect()
      if (url) {
        URL.revokeObjectURL(url)
      }
    }
  }, [])

  return (
    <div
      ref={ref}
      className={cn(
        'pointer-events-none bg-size-[100%_100%] bg-no-repeat text-foreground',
        jetBrainsMono.className,
        className,
      )}
    />
  )
}
