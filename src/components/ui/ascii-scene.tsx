'use client'

import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { useEffect, useRef } from 'react'

export type AsciiSceneKind = 'baseline' | 'build' | 'prove'

const MIN_FONT = 13
const MAX_FONT = 26
const LINE = 1.5
const FRAME_MS = 60
const REST = 99
const MAX_COLS = 56

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

interface Line {
  text: string
  hot?: boolean
}

function ruler(cols: number) {
  let line = ''

  for (let i = 0; i < cols; i++) {
    line += i % 6 === 0 ? '|' : '-'
  }

  return line
}

function baseline(t: number, cols: number): Line[] {
  const span = Math.max(1, cols - 8)
  const lines: Line[] = []

  for (let probe = 0; probe < 4; probe++) {
    const at = Math.floor(
      (0.5 - 0.5 * Math.cos(t * (0.9 + probe * 0.25) + probe)) * span,
    )
    const reading = (2.1 + 0.5 * Math.abs(Math.sin(t * 2.3 + probe))).toFixed(1)
    lines.push(
      { text: `${' '.repeat(at)}v`, hot: true },
      { text: ruler(cols) },
      { text: `${' '.repeat(at)}${reading}s`, hot: true },
    )

    if (probe < 3) {
      lines.push({ text: '' })
    }
  }

  return lines
}

function build(t: number, cols: number): Line[] {
  const length = Math.max(6, cols - 10)
  const loop = t % 4
  const widths = [0.92, 0.64, 0.8, 0.46, 0.72, 0.58, 0.86]

  return widths.map((width, row) => {
    const done = clamp((loop - row * 0.18) / 0.9)
    const target = Math.round(length * width)
    const filled = Math.round(done * target)
    const complete = done >= 1

    return {
      text: `[${'#'.repeat(filled)}${'.'.repeat(target - filled)}]${complete ? ' ok' : ''}`,
      hot: complete,
    }
  })
}

function prove(t: number, cols: number): Line[] {
  const length = Math.max(10, cols - 8)
  const loop = t % 4.5
  const before = Math.round(clamp(loop / 0.5) * length)
  const after = Math.round(clamp((loop - 0.7) / 0.6) * length * 0.25)
  const bar = (filled: number, label: string, done: boolean, hot: boolean) =>
    [0, 1, 2].map((row) => ({
      text: `${'#'.repeat(filled)}${row === 1 && done ? ` ${label}` : ''}`,
      hot,
    }))

  return [
    { text: 'before' },
    ...bar(before, '2.4s', before >= length, false),
    { text: '' },
    { text: 'after', hot: true },
    ...bar(after, '0.6s', after >= length * 0.25, true),
    { text: '' },
    { text: ruler(length) },
  ]
}

const SCENES = { baseline, build, prove }

export function AsciiScene({
  kind,
  className,
}: {
  kind: AsciiSceneKind
  className?: string
}) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')

    if (!(canvas && ctx)) {
      return
    }

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const scene = SCENES[kind]
    let width = 0
    let height = 0
    let cols = 0
    let rows = 0
    let cellW = 8
    let fontSize = MIN_FONT
    let cellH = MIN_FONT * LINE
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

    const draw = (t: number, alpha: number) => {
      ctx.clearRect(0, 0, width, height)

      if (cols < 12 || rows < 3) {
        return
      }

      const span = Math.min(cols - 4, MAX_COLS)
      const left = Math.floor((cols - span) / 2)
      const lines = scene(t, span)
      const start = Math.max(0, Math.floor((rows - lines.length) / 2))

      lines.forEach((line, row) => {
        if (!line.text) {
          return
        }

        ctx.globalAlpha = alpha * (line.hot ? 1 : 0.85)
        ctx.fillStyle = line.hot ? accent : ink
        ctx.fillText(line.text, left * cellW, (start + row) * cellH + cellH / 2)
      })
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      width = rect.width
      height = rect.height
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      fontSize = clamp(Math.floor(width / 34), MIN_FONT, MAX_FONT)
      cellH = Math.round(fontSize * LINE)
      ctx.font = `${fontSize}px ${getComputedStyle(canvas).fontFamily}`
      ctx.textBaseline = 'middle'
      cellW = ctx.measureText('M').width || 8
      cols = Math.floor(width / cellW)
      rows = Math.floor(height / cellH)

      draw(reduced.matches ? REST : 0, 1)
    }

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop)

      if (
        now - last < FRAME_MS ||
        document.documentElement.hasAttribute('data-title-morphing')
      ) {
        return
      }

      last = now
      draw((now - origin) / 1000, 1)
    }

    readColors()
    resize()
    const observer = new ResizeObserver(resize)
    observer.observe(canvas)
    const theme = new MutationObserver(() => {
      readColors()
      resize()
    })
    theme.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    })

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
    visible.observe(canvas)

    return () => {
      cancelAnimationFrame(raf)
      observer.disconnect()
      theme.disconnect()
      visible.disconnect()
    }
  }, [kind])

  return (
    <canvas
      ref={ref}
      className={cn(
        'pointer-events-none block text-foreground',
        jetBrainsMono.className,
        className,
      )}
    />
  )
}
