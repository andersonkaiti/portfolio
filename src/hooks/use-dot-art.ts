'use client'

import type { StaticImageData } from 'next/image'
import { useEffect, useRef } from 'react'

const GAP = 0.22

function paint(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  width: number,
  anchor: number,
) {
  const ctx = canvas.getContext('2d')

  if (!ctx) {
    return
  }

  const rows = image.height / 2
  const dark = document.documentElement.classList.contains('dark')
  const ratio = window.devicePixelRatio || 1
  const size = window.innerWidth < 768 ? 3 : 4
  const cell = Math.max(2, Math.round(size * ratio))
  const gap = Math.max(1, Math.round(cell * GAP))
  const cols = Math.min(image.width, 2 * Math.ceil((width * ratio) / cell / 2))

  canvas.width = cols * cell
  canvas.height = rows * cell
  canvas.style.width = `${canvas.width / ratio}px`
  canvas.style.height = `${canvas.height / ratio}px`

  ctx.imageSmoothingEnabled = false
  ctx.drawImage(
    image,
    (image.width - cols) * anchor,
    dark ? 0 : rows,
    cols,
    rows,
    0,
    0,
    canvas.width,
    canvas.height,
  )

  for (let x = cell - gap; x < canvas.width; x += cell) {
    ctx.clearRect(x, 0, gap, canvas.height)
  }

  for (let y = cell - gap; y < canvas.height; y += cell) {
    ctx.clearRect(0, y, canvas.width, gap)
  }
}

export function useDotArt<T extends HTMLElement>(
  { src }: StaticImageData,
  anchor = 0.5,
) {
  const ref = useRef<T>(null)

  useEffect(() => {
    const target = ref.current
    const canvas = target?.querySelector('canvas')

    if (!(target && canvas)) {
      return
    }

    const image = new Image()
    let active = true

    const draw = () => {
      paint(canvas, image, target.clientWidth, anchor)
      target.setAttribute('data-ready', '')
    }

    const resize = new ResizeObserver(draw)
    const theme = new MutationObserver(draw)

    image.onload = () => {
      if (active) {
        resize.observe(target)
        theme.observe(document.documentElement, { attributeFilter: ['class'] })
      }
    }
    image.src = src

    return () => {
      active = false
      resize.disconnect()
      theme.disconnect()
    }
  }, [src, anchor])

  return ref
}
