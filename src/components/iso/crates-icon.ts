import { HL } from '@lib/hairline/kernel'

const {
  Cam,
  clamp,
  disposer,
  facing,
  fit,
  flatDot,
  mk,
  open,
  place,
  pointer,
  prism,
  proj,
  put,
  register,
  rings,
  seg,
  solid,
  tdone,
  tset,
  tval,
  tween,
} = HL

const W = 150
const D = 62
const PAL = 5
const CRATES = [
  { x0: 8, x1: 52, y0: 10, y1: 52, h: 34 },
  { x0: 58, x1: 92, y0: 14, y1: 50, h: 24 },
  { x0: 98, x1: 142, y0: 8, y1: 54, h: 42 },
]
const LIT = 1
const LIFT = 14
const STEP = 50

export function mountCrates(stage: HTMLElement, svg: SVGSVGElement) {
  const bag = disposer()
  let act = -1

  const C = Cam(45, 0.5, 2.1)
  fit(
    C,
    [
      [0, 0, -PAL],
      [W, D + 18, -PAL],
      [W, D, 42 + LIFT],
      [0, 0, 42 + LIFT],
    ],
    200,
    166,
  )
  const P = proj(C)
  const front = facing(C)
  const g = mk('g', {}, svg)

  mk('path', { class: 'dash nf' }, g).setAttribute(
    'd',
    open([P(-6, D + 14, 0), P(W + 6, D + 14, 0)]),
  )
  const from = flatDot(g, C, 2.4, 'dot m')
  const to = flatDot(g, C, 2.4, 'dot off')
  place(from, P(-6, D + 14, 0))
  place(to, P(W + 6, D + 14, 0))

  const [pr, pi] = rings(0, 0, W, D, 6, 1.4)
  put(solid(g), prism(P, front, pr, pi, -PAL, 0))

  const crates = CRATES.map((c, i) => {
    const [ring, inner] = rings(c.x0, c.y0, c.x1, c.y1, 4.5, 1.2)
    return {
      i,
      c,
      ring,
      inner,
      el: solid(g),
      tape: mk('path', { class: 'lo nf' }, g),
      u: tween(0),
      to: 0,
      drawn: Number.NaN,
    }
  })

  const draw = (k: (typeof crates)[number], v: number) => {
    if (v === k.drawn) return
    k.drawn = v
    const z = v * LIFT
    const xm = (k.c.x0 + k.c.x1) / 2
    put(k.el, prism(P, front, k.ring, k.inner, z, z + k.c.h))
    k.tape.setAttribute(
      'd',
      seg(P(xm, k.c.y0 + 3, z + k.c.h), P(xm, k.c.y1 - 3, z + k.c.h)),
    )
  }

  const loop = register(stage, (_dt: number, now: number) => {
    let moving = false
    for (const k of crates) {
      draw(k, tval(k.u, now))
      if (!tdone(k.u, now)) moving = true
    }
    return moving
  })
  bag.add(loop.unregister)

  const hit = ([x, y]: [number, number]) => {
    let best = -1
    let d = 52 * 52
    for (const k of crates) {
      const c = P((k.c.x0 + k.c.x1) / 2, (k.c.y0 + k.c.y1) / 2, k.c.h / 2)
      const dd = (c[0] - x) ** 2 + (c[1] - y) ** 2
      if (dd < d) {
        d = dd
        best = k.i
      }
    }
    return best
  }

  const paint = () => {
    for (const k of crates) {
      k.el.sil.classList.toggle('hi', k.i === (act < 0 ? LIT : act))
    }
    to.setAttribute('class', act >= 0 ? 'dot m' : 'dot off')
    from.setAttribute('class', act >= 0 ? 'dot off' : 'dot m')
  }

  const setActive = (a: number) => {
    if (a === act) return
    const now = performance.now()
    const origin = a >= 0 ? a : act
    act = a
    for (const k of crates) {
      k.to = clamp(a === k.i ? 1 : 0, 0, 1)
      tset(k.u, k.to, now, Math.abs(k.i - origin) * STEP)
    }
    paint()
    loop.wake()
  }

  for (const k of crates) draw(k, 0)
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
