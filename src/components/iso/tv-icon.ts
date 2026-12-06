import { HL } from '@lib/hairline/kernel'

const {
  Cam,
  clamp,
  disposer,
  facing,
  fit,
  mk,
  pointer,
  poly,
  prism,
  proj,
  put,
  register,
  rings,
  solid,
  tdone,
  tset,
  tval,
  tween,
} = HL

const W = 124
const T = 5
const Z0 = 16
const H = 70
const BAR_W = 12
const BAR_Z = Z0 + 9
const BAR_MAX = H - 18
const REST = [0.4, 0.75, 0.5, 0.95, 0.6]
const LIT = 3
const REACH = [1, 0.4, 0.15]
const STEP = 45

const barX = (i: number) => 16 + i * 19

export function mountTv(stage: HTMLElement, svg: SVGSVGElement) {
  const bag = disposer()
  let act = -1

  const C = Cam(45, 0.5, 2.3)
  fit(
    C,
    [
      [0, -16, 0],
      [W, T + 16, 0],
      [0, 0, Z0 + H],
      [W, T, Z0 + H],
    ],
    200,
    166,
  )
  const P = proj(C)
  const front = facing(C)
  const g = mk('g', {}, svg)

  const [br, bi] = rings(W / 2 - 28, -16, W / 2 + 28, T + 16, 7, 1.4)
  put(solid(g), prism(P, front, br, bi, 0, 4))
  const [nr, ni] = rings(W / 2 - 6, 0, W / 2 + 6, T, 2, 0.8)
  put(solid(g), prism(P, front, nr, ni, 4, Z0))
  const [pr, pi] = rings(0, 0, W, T, 2.4, 0.9)
  put(solid(g), prism(P, front, pr, pi, Z0, Z0 + H))

  const bars = REST.map((u0, i) => ({
    el: mk('path', {}, g),
    u: tween(u0),
    to: u0,
    drawn: Number.NaN,
    i,
  }))

  const draw = (b: (typeof bars)[number], u: number) => {
    if (u === b.drawn) return
    b.drawn = u
    const x0 = barX(b.i)
    const top = BAR_Z + 6 + u * (BAR_MAX - 6)
    b.el.setAttribute(
      'd',
      poly([
        P(x0, T, BAR_Z),
        P(x0 + BAR_W, T, BAR_Z),
        P(x0 + BAR_W, T, top),
        P(x0, T, top),
      ]),
    )
  }

  const loop = register(stage, (_dt: number, now: number) => {
    let moving = false
    for (const b of bars) {
      draw(b, tval(b.u, now))
      if (!tdone(b.u, now)) moving = true
    }
    return moving
  })
  bag.add(loop.unregister)

  const hit = ([x, y]: [number, number]) => {
    let best = -1
    let d = 40 * 40
    for (const b of bars) {
      const c = P(barX(b.i) + BAR_W / 2, T, BAR_Z + BAR_MAX / 2)
      const dd = (c[0] - x) ** 2 + (c[1] - y) ** 2
      if (dd < d) {
        d = dd
        best = b.i
      }
    }
    return best
  }

  const paint = () => {
    for (const b of bars) {
      b.el.setAttribute('class', b.i === (act < 0 ? LIT : act) ? 'hi' : '')
    }
  }

  const setActive = (a: number) => {
    if (a === act) return
    const now = performance.now()
    const from = a >= 0 ? a : act
    act = a
    for (const b of bars) {
      const rest = REST[b.i] ?? 0
      const f = a < 0 ? 0 : (REACH[Math.min(Math.abs(b.i - a), 2)] ?? 0)
      b.to = clamp(a < 0 ? rest : rest + (1 - rest) * f, 0, 1)
      tset(b.u, b.to, now, Math.abs(b.i - from) * STEP)
    }
    paint()
    loop.wake()
  }

  for (const b of bars) draw(b, b.to)
  paint()
  bag.add(
    pointer(stage, {
      move: (p: [number, number]) => setActive(hit(p)),
      leave: () => setActive(-1),
    }),
  )
  bag.add(() => svg.replaceChildren())

  return bag.dispose as () => void
}
