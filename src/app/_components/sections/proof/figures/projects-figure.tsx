import { Fade } from '@components/ui/fade'
import type { CSSProperties } from 'react'

const COLUMNS = 5
const ROWS = 4
const PITCH = 57
const HALF = 24
const RADIUS = 8
const DEPTH = 8
const COS = 0.866
const SPAN = COS * (2 * (HALF - RADIUS) + Math.SQRT2 * RADIUS)
const ISO = `matrix(${COS} .5 -${COS} .5 0 0)`

const GLYPHS = {
  system: 'M4 4h7v9H4zM15 4h5v5h-5zM15 13h5v7h-5zM4 17h7v3H4z',
  app: 'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
  lambda: 'M7 20l5-11M8 4h2l7 16h1',
  bucket: 'M5 6h14l-2 14H7zM5 6a7 2 0 0 1 14 0a7 2 0 0 1-14 0',
  data: 'M5 6a7 2.5 0 1 0 14 0a7 2.5 0 1 0-14 0v12a7 2.5 0 0 0 14 0V6M5 12a7 2.5 0 0 0 14 0',
  queue: 'M12 4l8 4-8 4-8-4zM4 12l8 4 8-4M4 16l8 4 8-4',
  table: 'M4 5h16v14H4zM4 10h16M10 10v9',
}

const KINDS: (keyof typeof GLYPHS)[] = [
  'system',
  'lambda',
  'app',
  'table',
  'bucket',
  'data',
  'app',
  'system',
  'queue',
  'app',
  'lambda',
  'table',
  'data',
  'system',
  'lambda',
  'app',
  'bucket',
  'system',
  'app',
  'table',
]

const LIT = 7
const LIFT: Record<number, number> = { [LIT]: 24, 3: 7, 5: 9, 14: 10, 16: 6 }

const SLABS = KINDS.map((kind, index) => {
  const column = index % COLUMNS
  const row = Math.floor(index / COLUMNS)

  return {
    id: index,
    kind,
    order: column + row,
    x: Math.round(COS * PITCH * (column - row - (COLUMNS - ROWS) / 2)),
    y: Math.round(0.5 * PITCH * (column + row - (COLUMNS + ROWS - 2) / 2)),
    lift: LIFT[index] ?? 0,
  }
}).sort((a, b) => a.order - b.order)

const TOP = {
  x: -HALF,
  y: -HALF,
  width: HALF * 2,
  height: HALF * 2,
  rx: RADIUS,
  transform: ISO,
}

export function ProjectsFigure() {
  return (
    <div className="relative h-72 overflow-hidden">
      <svg
        className="absolute inset-0 size-full"
        preserveAspectRatio="xMidYMid slice"
        role="presentation"
        viewBox="-192 -150 384 288"
      >
        <defs>
          {['face', 'rim', 'face-on', 'rim-on'].map((tone) => (
            <linearGradient id={`pj-${tone}`} key={tone} x2="1" y2="1">
              <stop className={`ak-slab-${tone}`} />
              <stop className={`ak-slab-${tone} ak-slab-end`} offset="1" />
            </linearGradient>
          ))}
          <radialGradient id="pj-shade">
            <stop className="ak-slab-shade" />
            <stop className="ak-slab-shade" offset="1" stopOpacity="0" />
          </radialGradient>
          {['', '-on'].map((tone) => (
            <g id={`pj${tone}`} key={tone}>
              <g className={`ak-slab-side${tone}`}>
                <rect {...TOP} transform={`translate(0 ${DEPTH}) ${ISO}`} />
                <path d={`M-${SPAN} 0h${SPAN * 2}v${DEPTH}h-${SPAN * 2}z`} />
              </g>
              <rect
                {...TOP}
                fill={`url(#pj-face${tone})`}
                stroke={`url(#pj-rim${tone})`}
              />
            </g>
          ))}
          {Object.entries(GLYPHS).map(([kind, path]) => (
            <path
              d={path}
              id={`pj-${kind}`}
              key={kind}
              transform={`${ISO} translate(-12 -12)`}
            />
          ))}
        </defs>
        {SLABS.map(({ id, kind, order, x, y, lift }) => (
          <g key={id} transform={`translate(${x} ${y})`}>
            {id === LIT && (
              <ellipse cy="14" fill="url(#pj-shade)" rx="76" ry="44" />
            )}
            <g
              transform={`translate(0 -${lift})${id === LIT ? ' scale(1.22)' : ''}`}
            >
              <g
                className="ak-slab"
                style={{ '--d': `${order * 0.09}s` } as CSSProperties}
              >
                <use href={id === LIT ? '#pj-on' : '#pj'} />
                <use
                  className={
                    id === LIT
                      ? 'ak-slab-glyph stroke-primary'
                      : 'ak-slab-glyph'
                  }
                  href={`#pj-${kind}`}
                />
              </g>
            </g>
          </g>
        ))}
      </svg>
      <Fade to="edges" />
    </div>
  )
}
