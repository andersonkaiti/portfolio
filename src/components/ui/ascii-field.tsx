'use client'

import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { useEffect, useRef } from 'react'

const RAMP = ' .:-.+'
const FRAME_MS = 83
const CELL_W = 12
const CELL_H = 20
const FONT = 12
const REST_TIME = 6

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

export function AsciiField({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')

    if (!(canvas && ctx)) {
      return
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let ink = ''
    let font = ''
    let raf = 0
    let last = 0
    let visible = false

    const readStyle = () => {
      const style = getComputedStyle(canvas)
      ink = style.color
      font = `${FONT}px ${style.fontFamily}`
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, width, height)
      ctx.font = font
      ctx.textBaseline = 'top'
      ctx.fillStyle = ink

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const a =
            Math.sin(x * 0.14 + t * 0.22) * Math.sin(y * 0.33 - t * 0.17)
          const b =
            Math.sin((x * 0.6 + y) * 0.09 + t * 0.12) *
            Math.sin((x - y * 0.8) * 0.07 - t * 0.1)
          const lum = clamp(((a + b) / 2 - 0.05) * 2.4, 0, 0.85)

          if (lum < 0.1) {
            continue
          }

          const glyph = RAMP.charAt(
            clamp(Math.round(lum * (RAMP.length - 1)), 1, RAMP.length - 1),
          )

          ctx.globalAlpha = 0.3 + lum * 0.4
          ctx.fillText(glyph, x * CELL_W, y * CELL_H)
        }
      }

      ctx.globalAlpha = 1
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const ratio = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      cols = Math.ceil(width / CELL_W)
      rows = Math.ceil(height / CELL_H)
      canvas.width = Math.max(1, Math.round(width * ratio))
      canvas.height = Math.max(1, Math.round(height * ratio))
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      readStyle()
      draw(reduced.matches ? REST_TIME : performance.now() / 1000)
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)

      if (now - last < FRAME_MS) {
        return
      }

      last = now
      draw(now / 1000)
    }

    const start = () => {
      if (!raf && visible && !reduced.matches) {
        raf = requestAnimationFrame(loop)
      }
    }

    const stop = () => {
      cancelAnimationFrame(raf)
      raf = 0
    }

    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(canvas)

    const intersection = new IntersectionObserver(([entry]) => {
      visible = Boolean(entry?.isIntersecting)
      if (visible) {
        start()
      } else {
        stop()
      }
    })
    intersection.observe(canvas)

    const onMotion = () => {
      stop()
      if (reduced.matches) {
        draw(REST_TIME)
      } else {
        start()
      }
    }
    reduced.addEventListener('change', onMotion)

    const theme = new MutationObserver(() => {
      readStyle()
      if (!raf) {
        draw(reduced.matches ? REST_TIME : performance.now() / 1000)
      }
    })
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

    return () => {
      stop()
      resizeObserver.disconnect()
      intersection.disconnect()
      theme.disconnect()
      reduced.removeEventListener('change', onMotion)
    }
  }, [])

  return (
    <canvas
      ref={ref}
      className={cn(
        'pointer-events-none text-foreground',
        jetBrainsMono.className,
        className,
      )}
    />
  )
}
