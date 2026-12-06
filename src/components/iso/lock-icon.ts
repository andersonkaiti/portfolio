import { HL } from '@lib/hairline/kernel'

const {
  Cam,
  disposer,
  facing,
  fit,
  mk,
  place,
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
  unproj,
} = HL

const W = 70
const D = 42
const BH = 30
const CX = W / 2
const CY = D / 2
const RO = 21
const RI = 15
const LIFT = 14
const SAMPLES = 14

export function mountLock(stage: HTMLElement, svg: SVGSVGElement) {
  const bag = disposer()
  let open = false

  const C = Cam(45, 0.5, 2.5)
  fit(
    C,
    [
      [0, 0, 0],
      [W, D, 0],
      [CX, CY, BH + RO + LIFT + 2],
    ],
    200,
    166,
  )
  const P = proj(C)
  const front = facing(C)
  const g = mk('g', {}, svg)

  const [br, bi] = rings(0, 0, W, D, 9, 1.8)
  put(solid(g), prism(P, front, br, bi, 0, BH))

  const key = mk('ellipse', { rx: 2.4, ry: 2.4, class: 'dot off' }, g)
  place(key, P(CX, D, BH / 2))
  const slot = mk('path', { class: 'lo nf' }, g)
  slot.setAttribute(
    'd',
    poly([
      P(CX - 0.8, D, BH / 2 - 2),
      P(CX + 0.8, D, BH / 2 - 2),
      P(CX + 0.8, D, BH / 2 - 9),
      P(CX - 0.8, D, BH / 2 - 9),
    ]),
  )

  const shackle = mk('path', { class: 'sil hi' }, g)
  const u = tween(0)
  let drawn = Number.NaN

  const arc = (r: number, zc: number, from: number, to: number) => {
    const pts: [number, number][] = []
    for (let i = 0; i <= SAMPLES; i++) {
      const a = Math.PI * (from + (to - from) * (i / SAMPLES))
      pts.push(P(CX + r * Math.cos(a), CY, zc + r * Math.sin(a)))
    }
    return pts
  }

  const draw = (v: number) => {
    if (v === drawn) return
    drawn = v
    const zc = BH + RO - 4 + v * LIFT
    const outer = arc(RO, zc, 1, 0)
    const inner = arc(RI, zc, 0, 1)
    const base = (r: number) => [P(CX + r, CY, BH), P(CX - r, CY, BH)]
    const [oR, oL] = base(RO)
    const [iR, iL] = base(RI)
    shackle.setAttribute(
      'd',
      poly(
        [oL, ...outer, oR, iR, ...inner, iL].filter(Boolean) as [
          number,
          number,
        ][],
      ),
    )
  }

  const loop = register(stage, (_dt: number, now: number) => {
    draw(tval(u, now))
    return !tdone(u, now)
  })
  bag.add(loop.unregister)

  const near = ([x, y]: [number, number]) => {
    const [wx, wy] = unproj(C, x, y, 0)
    return wx > -14 && wx < W + 14 && wy > -14 && wy < D + 14
  }

  const setOpen = (next: boolean) => {
    if (next === open) return
    open = next
    key.setAttribute('class', open ? 'dot m' : 'dot off')
    tset(u, open ? 1 : 0, performance.now(), 0)
    loop.wake()
  }

  draw(0)
  bag.add(
    pointer(stage, {
      move: (p: [number, number]) => setOpen(near(p)),
      leave: () => setOpen(false),
    }),
  )
  bag.add(() => svg.replaceChildren())

  return bag.dispose as () => void
}
