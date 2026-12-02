'use client'

import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { useEffect, useRef } from 'react'

const RAMP = ' .:-=+*#%@'
const TEXT = '404'
const FRAME_MS = 60
const REST_TIME = 3.2
const LINE = 1.35

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

export function Ascii404({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')

    if (!(canvas && ctx)) {
      return
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pointer = { x: -100, y: -100, target: 0, strength: 0 }
    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let cellW = 8
    let cellH = 12
    let mask = new Uint8Array(0)
    let ink = ''
    let accent = ''
    let raf = 0
    let last = 0
    let origin = 0

    const readColors = () => {
      const style = getComputedStyle(canvas)
      ink = style.color
      accent = style.getPropertyValue('--primary').trim() || ink
    }

    const buildMask = () => {
      const sheet = document.createElement('canvas')
      sheet.width = Math.max(1, Math.round(width))
      sheet.height = Math.max(1, Math.round(height))
      const sctx = sheet.getContext('2d', { willReadFrequently: true })

      if (!sctx) {
        return
      }

      let size = height * 1.02
      sctx.font = `900 ${size}px system-ui, "Segoe UI", Arial, sans-serif`
      const measured = sctx.measureText(TEXT).width

      if (measured > width * 0.96) {
        size *= (width * 0.96) / measured
      }

      sctx.font = `900 ${size}px system-ui, "Segoe UI", Arial, sans-serif`
      sctx.textAlign = 'center'
      sctx.textBaseline = 'middle'
      sctx.fillStyle = '#000'
      sctx.fillText(TEXT, width / 2, height / 2 + size * 0.04)
      const pixels = sctx.getImageData(0, 0, sheet.width, sheet.height).data
      mask = new Uint8Array(cols * rows)

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          const px = Math.min(
            sheet.width - 1,
            Math.floor(x * cellW + cellW / 2),
          )
          const py = Math.min(
            sheet.height - 1,
            Math.floor(y * cellH + cellH / 2),
          )
          mask[y * cols + x] =
            (pixels[(py * sheet.width + px) * 4 + 3] ?? 0) > 110 ? 1 : 0
        }
      }
    }

    const draw = (t: number, calm: boolean) => {
      ctx.clearRect(0, 0, width, height)
      const sweep = ((t * 0.32) % 1.5) - 0.25

      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (!mask[y * cols + x]) {
            continue
          }

          const wave =
            (Math.sin(x * 0.21 + t * 1.1) +
              Math.sin(y * 0.55 - t * 0.8) +
              Math.sin((x + y) * 0.13 + t * 0.6) +
              3) /
            6
          const along = x / cols - sweep
          const scan = calm ? 0 : Math.exp(-(along * along) / 0.0035)
          const dist = Math.hypot(
            x - pointer.x,
            (y - pointer.y) * (cellH / cellW),
          )
          const near = pointer.strength * Math.exp((-dist * dist) / 70)
          const lum = clamp(0.3 + wave * 0.55 + scan * 0.6 + near * 0.6)
          const glyph = RAMP.charAt(
            clamp(Math.round(lum * (RAMP.length - 1)), 1, RAMP.length - 1),
          )
          const hot = scan > 0.35 || near > 0.3

          ctx.globalAlpha = hot ? 1 : 0.35 + lum * 0.6
          ctx.fillStyle = hot ? accent : ink
          ctx.fillText(glyph, x * cellW + cellW / 2, y * cellH + cellH / 2)
        }
      }
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height

      if (width < 40 || height < 20) {
        return
      }

      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      const fontSize = clamp(Math.floor(width / 52), 9, 18)
      ctx.font = `${fontSize}px ${getComputedStyle(canvas).fontFamily}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      cellW = ctx.measureText('M').width || 7
      cellH = Math.round(fontSize * LINE)
      cols = Math.floor(width / cellW)
      rows = Math.floor(height / cellH)
      buildMask()

      if (reduced.matches) {
        draw(REST_TIME, true)
      }
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)
      pointer.strength += (pointer.target - pointer.strength) * 0.15

      if (now - last < FRAME_MS) {
        return
      }

      last = now
      draw((now - origin) / 1000, false)
    }

    const visible = new IntersectionObserver(
      ([entry]) => {
        cancelAnimationFrame(raf)
        raf = 0

        if (entry?.isIntersecting && !reduced.matches) {
          origin = performance.now()
          raf = requestAnimationFrame(loop)
        }
      },
      { threshold: 0.05 },
    )

    const move = (event: PointerEvent) => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = (event.clientX - rect.left) / cellW
      pointer.y = (event.clientY - rect.top) / cellH
      pointer.target = 1
    }

    const leave = () => {
      pointer.target = 0
    }

    const resizeObserver = new ResizeObserver(resize)
    const theme = new MutationObserver(() => {
      readColors()

      if (reduced.matches) {
        draw(REST_TIME, true)
      }
    })

    readColors()
    resize()
    resizeObserver.observe(canvas)
    visible.observe(canvas)
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })
    canvas.addEventListener('pointermove', move, { passive: true })
    canvas.addEventListener('pointerleave', leave)

    return () => {
      cancelAnimationFrame(raf)
      resizeObserver.disconnect()
      visible.disconnect()
      theme.disconnect()
      canvas.removeEventListener('pointermove', move)
      canvas.removeEventListener('pointerleave', leave)
    }
  }, [])

  return (
    <div aria-hidden="true" className="contents">
      <canvas
        ref={ref}
        className={cn(
          'block text-foreground',
          jetBrainsMono.className,
          className,
        )}
      />
    </div>
  )
}
