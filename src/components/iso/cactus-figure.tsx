'use client'

import { HL } from '@lib/hairline/kernel'
import { cn } from 'cn'
import { useEffect, useRef } from 'react'
import { FIGURE_THEME } from './figure-theme'

const {
  Cam,
  clamp,
  disposer,
  facing,
  fit,
  hull,
  mk,
  pointer,
  poly,
  prism,
  proj,
  put,
  register,
  rings,
  solid,
  spring,
  stepS,
  unproj,
} = HL

type V3 = [number, number, number]
type Pt = [number, number]
type Project = (x: number, y: number, z: number) => Pt

const PW = 136
const PD = 104
const PB = 9
const PR = 28
const CX = 94
const CY = 36
const TR = 9
const TH = 76
const ARMS = [
  { side: 1, at: 30, out: 20, up: 26, r: 5.6 },
  { side: -1, at: 42, out: 17, up: 18, r: 5 },
]
const RW = 11
const REST: Pt = [36, 70]
const PULL = 0.75
const PEBBLES: V3[] = [
  [CX + 18, CY + 16, 2.8],
  [CX + 25, CY + 7, 2],
  [CX - 16, CY + 20, 2.2],
]

const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]]
const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const mul = (a: V3, k: number): V3 => [a[0] * k, a[1] * k, a[2] * k]
const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0],
]
const unit = (a: V3) => mul(a, 1 / Math.hypot(a[0], a[1], a[2]))

function capsule(a: V3, b: V3, r: number) {
  const u = unit(sub(b, a))
  const v = unit(cross(u, Math.abs(u[2]) > 0.9 ? [1, 0, 0] : [0, 0, 1]))
  const w = cross(u, v)
  const points: V3[] = []
  const ring = (center: V3, radius: number) => {
    for (let k = 0; k < 20; k++) {
      const t = (k / 20) * Math.PI * 2
      points.push(
        add(
          center,
          add(mul(v, radius * Math.cos(t)), mul(w, radius * Math.sin(t))),
        ),
      )
    }
  }
  for (const [end, dir] of [
    [a, -1],
    [b, 1],
  ] as [V3, number][]) {
    for (const f of [0, 0.5, 0.8, 0.95]) {
      ring(add(end, mul(u, dir * r * f)), r * Math.sqrt(1 - f * f))
    }
  }
  return points
}

const segment = (a: Pt, b: Pt) => `M${a.join(' ')} L${b.join(' ')}`

function mount(stage: HTMLElement, svg: SVGSVGElement) {
  const bag = disposer()

  const C = Cam(45, 0.5, 1.6)
  fit(
    C,
    [
      [0, 0, -PB],
      [PW, 0, -PB],
      [PW, PD, -PB],
      [0, PD, -PB],
      [CX, CY, TH + TR],
    ],
    200,
    170,
  )
  const P: Project = proj(C)
  const front = facing(C)
  const at = (p: V3) => P(p[0], p[1], p[2])
  const outline = (points: V3[]) => poly(hull(points.map(at)))

  const g = mk('g', {}, svg)
  const [pr, pi] = rings(0, 0, PW, PD, PR, 2.4)
  put(solid(g), prism(P, front, pr, pi, -PB, 0))

  for (const [x, y, r] of PEBBLES) {
    const [ring, inner] = rings(x - r, y - r, x + r, y + r, r, r * 0.4)
    put(solid(g), prism(P, front, ring, inner, 0, r * 0.7))
  }

  const cactus = mk('g', {}, g)
  const across: V3 = [Math.SQRT1_2, -Math.SQRT1_2, 0]
  for (const arm of ARMS) {
    const root: V3 = [
      CX + across[0] * arm.side * TR * 0.4,
      CY + across[1] * arm.side * TR * 0.4,
      arm.at,
    ]
    const elbow = add(root, mul(across, arm.side * arm.out))
    const tip = add(elbow, [0, 0, arm.up])
    mk(
      'path',
      { d: outline(capsule(root, elbow, arm.r)), class: 'sil' },
      cactus,
    )
    mk('path', { d: outline(capsule(elbow, tip, arm.r)), class: 'sil' }, cactus)
    const face: V3 = [
      -Math.SQRT1_2 * arm.r * 0.55,
      -Math.SQRT1_2 * arm.r * 0.55,
      0,
    ]
    mk(
      'path',
      {
        d: segment(
          at(add(elbow, add(face, [0, 0, arm.r * 0.4]))),
          at(add(tip, face)),
        ),
        class: 'nf lo',
      },
      cactus,
    )
  }
  mk(
    'path',
    { d: outline(capsule([CX, CY, 0], [CX, CY, TH], TR)), class: 'sil' },
    cactus,
  )
  for (const angle of [-38, 0, 38]) {
    const t = ((225 + angle) * Math.PI) / 180
    const dx = Math.cos(t) * TR * 0.92
    const dy = Math.sin(t) * TR * 0.92
    mk(
      'path',
      {
        d: segment(P(CX - dx, CY - dy, 1), P(CX - dx, CY - dy, TH)),
        class: 'nf lo',
      },
      cactus,
    )
  }

  const weed = mk('g', {}, g)
  const ball = mk('path', { class: 'sil hi' }, weed)
  const scribble = mk('path', { class: 'nf lo' }, weed)
  const origin = P(0, 0, 0)
  const side = P(RW, -RW, 0)
  const radius =
    Math.hypot(side[0] - origin[0], side[1] - origin[1]) / Math.SQRT2

  const sx = spring(REST[0])
  const sy = spring(REST[1])
  let roll = 0
  let last: Pt = [REST[0], REST[1]]
  let drawn = ''
  let ahead: boolean | null = null

  const draw = (x: number, y: number) => {
    const c = P(x, y, RW)
    roll += Math.hypot(x - last[0], y - last[1]) / RW
    last = [x, y]
    const key = `${c[0].toFixed(2)}${c[1].toFixed(2)}${roll.toFixed(2)}`
    if (key === drawn) return
    drawn = key

    let rim = ''
    for (let j = 0; j <= 40; j++) {
      const t = (j / 40) * Math.PI * 2
      rim += `${j ? 'L' : 'M'}${(c[0] + radius * Math.cos(t)).toFixed(2)} ${(c[1] + radius * Math.sin(t)).toFixed(2)}`
    }
    ball.setAttribute('d', `${rim}Z`)

    let loops = ''
    for (let k = 0; k < 3; k++) {
      const a = roll + (k * Math.PI) / 3
      const rx = radius * 0.78
      const ry = radius * (0.28 + 0.14 * k)
      for (let j = 0; j <= 24; j++) {
        const t = (j / 24) * Math.PI * 2
        const ex = rx * Math.cos(t)
        const ey = ry * Math.sin(t)
        loops += `${j ? 'L' : 'M'}${(c[0] + ex * Math.cos(a) - ey * Math.sin(a)).toFixed(2)} ${(c[1] + ex * Math.sin(a) + ey * Math.cos(a)).toFixed(2)}`
      }
    }
    scribble.setAttribute('d', loops)

    const inFront = x + y > CX + CY
    if (inFront !== ahead) {
      ahead = inFront
      if (inFront) cactus.after(weed)
      else weed.after(cactus)
    }
  }

  const loop = register(stage, (dt: number) => {
    const a = stepS(sx, dt)
    const b = stepS(sy, dt)
    draw(sx.x, sy.x)
    return a || b
  })
  bag.add(loop.unregister)

  const keepClear = (x: number, y: number): Pt => {
    const dx = x - CX
    const dy = y - CY
    const dist = Math.hypot(dx, dy)
    const min = TR + RW + 4
    if (dist >= min) return [x, y]
    const k = min / (dist || 1)
    return [CX + dx * k, CY + dy * k]
  }

  const aim = ([x, y]: Pt) => {
    sx.t = x
    sy.t = y
    loop.wake()
  }

  const move = ([px, py]: Pt) => {
    const [wx, wy] = unproj(C, px, py, 0)
    if (wx < 0 || wx > PW || wy < 0 || wy > PD) {
      aim(REST)
      return
    }
    aim(
      keepClear(
        clamp(REST[0] + (wx - REST[0]) * PULL, RW + 6, PW - RW - 6),
        clamp(REST[1] + (wy - REST[1]) * PULL, RW + 6, PD - RW - 6),
      ),
    )
  }

  draw(REST[0], REST[1])
  bag.add(pointer(stage, { move, leave: () => aim(REST) }))
  bag.add(() => svg.replaceChildren())

  return bag.dispose as () => void
}

export function CactusFigure({ className }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = ref.current
    if (!stage) return
    HL.inject(document)
    const svg = HL.mk('svg', { viewBox: '0 0 400 320' }, stage)
    const dispose = mount(stage, svg)
    return () => {
      dispose()
      svg.remove()
    }
  }, [])

  return (
    <div
      ref={ref}
      aria-hidden="true"
      data-hairline="cactus"
      className={cn(className)}
      style={FIGURE_THEME}
    />
  )
}
