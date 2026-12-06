import { HL } from '@lib/hairline/kernel'

const {
  Cam,
  clamp,
  disposer,
  facing,
  fit,
  mk,
  pointer,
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

interface Part {
  x0: number
  y0: number
  x1: number
  y1: number
  h: number
  z?: number
  r?: number
}

interface Config {
  parts: Part[]
  floor?: Part
  scale: number
  lit: number
  reach: number
  rise: (index: number, active: number) => number
}

const STEP = 50

export function build(cfg: Config) {
  return (stage: HTMLElement, svg: SVGSVGElement) => {
    const bag = disposer()
    let act = -1

    const C = Cam(45, 0.5, cfg.scale)
    const all = cfg.floor ? [cfg.floor, ...cfg.parts] : cfg.parts
    const box: [number, number, number][] = []
    for (const p of all) {
      const top = (p.z ?? 0) + p.h + cfg.reach
      box.push([p.x0, p.y0, p.z ?? 0], [p.x1, p.y1, p.z ?? 0])
      box.push([p.x0, p.y0, top], [p.x1, p.y1, top])
    }
    fit(C, box, 200, 166)
    const P = proj(C)
    const front = facing(C)
    const g = mk('g', {}, svg)

    if (cfg.floor) {
      const f = cfg.floor
      const [fr, fi] = rings(f.x0, f.y0, f.x1, f.y1, f.r ?? 6, 1.4)
      put(solid(g), prism(P, front, fr, fi, f.z ?? 0, (f.z ?? 0) + f.h))
    }

    const order = cfg.parts
      .map((p, i) => ({ p, i }))
      .sort((a, b) => a.p.x0 + a.p.y0 - (b.p.x0 + b.p.y0))

    const items = order.map(({ p, i }) => {
      const [ring, inner] = rings(p.x0, p.y0, p.x1, p.y1, p.r ?? 4, 1.2)
      return {
        i,
        p,
        ring,
        inner,
        el: solid(g),
        u: tween(0),
        to: 0,
        drawn: Number.NaN,
      }
    })

    const draw = (it: (typeof items)[number], v: number) => {
      if (v === it.drawn) return
      it.drawn = v
      const z = (it.p.z ?? 0) + v
      put(it.el, prism(P, front, it.ring, it.inner, z, z + it.p.h))
    }

    const loop = register(stage, (_dt: number, now: number) => {
      let moving = false
      for (const it of items) {
        draw(it, tval(it.u, now))
        if (!tdone(it.u, now)) moving = true
      }
      return moving
    })
    bag.add(loop.unregister)

    const hit = ([x, y]: [number, number]) => {
      let best = -1
      let d = 56 * 56
      for (const it of items) {
        const c = P(
          (it.p.x0 + it.p.x1) / 2,
          (it.p.y0 + it.p.y1) / 2,
          (it.p.z ?? 0) + it.p.h / 2,
        )
        const dd = (c[0] - x) ** 2 + (c[1] - y) ** 2
        if (dd < d) {
          d = dd
          best = it.i
        }
      }
      return best
    }

    const paint = () => {
      for (const it of items) {
        it.el.sil.classList.toggle('hi', it.i === (act < 0 ? cfg.lit : act))
      }
    }

    const setActive = (a: number) => {
      if (a === act) return
      const now = performance.now()
      const origin = a >= 0 ? a : act
      act = a
      for (const it of items) {
        it.to = a < 0 ? 0 : clamp(cfg.rise(it.i, a), 0, cfg.reach)
        tset(it.u, it.to, now, Math.abs(it.i - origin) * STEP)
      }
      paint()
      loop.wake()
    }

    for (const it of items) draw(it, 0)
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
}

const lone = (reach: number) => (i: number, a: number) => (i === a ? reach : 0)

export const mountOrgs = build({
  scale: 2.3,
  lit: 1,
  reach: 12,
  parts: [
    { x0: 0, y0: 0, x1: 38, y1: 34, h: 52, r: 5 },
    { x0: 46, y0: 6, x1: 78, y1: 40, h: 74, r: 5 },
    { x0: 86, y0: 0, x1: 122, y1: 30, h: 38, r: 5 },
  ],
  floor: { x0: -8, y0: -8, x1: 130, y1: 48, h: 4, z: -4, r: 7 },
  rise: lone(12),
})

export const mountYears = build({
  scale: 2.2,
  lit: 3,
  reach: 10,
  parts: [
    { x0: 0, y0: 0, x1: 28, y1: 42, h: 14, r: 4 },
    { x0: 32, y0: 0, x1: 60, y1: 42, h: 28, r: 4 },
    { x0: 64, y0: 0, x1: 92, y1: 42, h: 42, r: 4 },
    { x0: 96, y0: 0, x1: 124, y1: 42, h: 56, r: 4 },
  ],
  rise: (i, a) => (i >= a ? 10 : 0),
})

export const mountStack = build({
  scale: 2.4,
  lit: 3,
  reach: 30,
  parts: [
    { x0: 0, y0: 0, x1: 84, y1: 60, h: 7, z: 0, r: 9 },
    { x0: 0, y0: 0, x1: 84, y1: 60, h: 7, z: 10, r: 9 },
    { x0: 0, y0: 0, x1: 84, y1: 60, h: 7, z: 20, r: 9 },
    { x0: 0, y0: 0, x1: 84, y1: 60, h: 7, z: 30, r: 9 },
  ],
  rise: (i, a) => (i >= a ? (i - a + 1) * 7 : 0),
})

export const mountDomains = build({
  scale: 2.1,
  lit: 4,
  reach: 12,
  parts: [0, 1, 2, 3, 4, 5].map((n) => ({
    x0: (n % 3) * 46,
    y0: Math.floor(n / 3) * 46,
    x1: (n % 3) * 46 + 40,
    y1: Math.floor(n / 3) * 46 + 40,
    h: [10, 18, 12, 22, 14, 8][n] ?? 10,
    r: 6,
  })),
  rise: lone(12),
})
