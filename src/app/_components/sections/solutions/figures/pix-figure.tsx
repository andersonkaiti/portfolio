import { Fade } from '@components/ui/fade'
import { Check } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const SIZE = 21
const EYES = [
  [0, 0],
  [SIZE - 7, 0],
  [0, SIZE - 7],
] as const

const inEye = (x: number, y: number) =>
  EYES.some(
    ([ex, ey]) => x >= ex - 1 && x <= ex + 7 && y >= ey - 1 && y <= ey + 7,
  )

const noise = (x: number, y: number) => {
  const value = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return value - Math.floor(value)
}

const MODULES = Array.from({ length: SIZE }, (_, y) => {
  const row = Array.from({ length: SIZE }, (_, x) =>
    !inEye(x, y) && noise(x, y) > 0.52 ? '1' : '0',
  ).join('')

  return [...row.matchAll(/1+/g)]
    .map(
      ({ 0: run, index }) => `M${index} ${y}h${run.length}v1h-${run.length}z`,
    )
    .join('')
}).join('')

export async function PixFigure() {
  const t = await getTranslations('solutions.figures.pix')

  return (
    <div className="relative h-[270px] overflow-hidden">
      {['-rotate-9', '-rotate-5', 'rotate-4'].map((tilt) => (
        <div
          className={`ak-fig-ghost top-9 left-1/2 h-72 w-52 -translate-x-1/2 origin-bottom rounded-xl ${tilt}`}
          key={tilt}
        />
      ))}
      <div className="ak-fig-raised absolute top-9 left-1/2 h-72 w-52 -translate-x-1/2 rounded-xl p-5">
        <div className="flex items-center justify-between text-[13px]">
          <span className="text-muted-foreground">Pix</span>
          <span className="flex items-center gap-1.5 text-primary">
            <span className="relative rounded-full">
              <Check className="size-3.5" />
              <i
                className="ak-ping"
                style={{ '--d': '.95s', '--s': '2.2' } as CSSProperties}
              />
            </span>
            {t('paid')}
          </span>
        </div>
        <div className="mt-2 text-[22px] leading-none font-semibold tracking-[-0.02em] text-foreground tabular-nums">
          {t('amount')}
        </div>
        <div className="relative mt-5">
          <svg
            aria-hidden="true"
            className="w-full fill-foreground/70"
            shapeRendering="crispEdges"
            viewBox={`0 0 ${SIZE} ${SIZE}`}
          >
            <path d={MODULES} />
            {EYES.map(([x, y]) => (
              <path
                d={`M${x} ${y}h7v7h-7zM${x + 1} ${y + 1}v5h5v-5zM${x + 2} ${y + 2}h3v3h-3z`}
                fillRule="evenodd"
                key={`${x}-${y}`}
              />
            ))}
          </svg>
          <i
            className="ak-beam inset-x-0 top-0 h-0.5"
            style={{ '--y': '130px', '--t': '1s' } as CSSProperties}
          />
        </div>
      </div>
      <Fade to="bottom" />
    </div>
  )
}
