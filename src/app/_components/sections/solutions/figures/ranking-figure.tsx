import { HeartIcon, RiseIcon } from '@components/ui/icons'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const ABOVE = [
  { rank: 1, name: 'Ana', points: 920 },
  { rank: 2, name: 'Bruno', points: 870 },
]

const BELOW = { rank: 4, name: 'Carla', points: 610 }

const RING = 2 * Math.PI * 17

export async function RankingFigure() {
  const t = await getTranslations('solutions.figures.ranking')

  return (
    <div className="relative h-[270px] overflow-hidden">
      <div className="relative mx-auto h-full max-w-sm text-sm">
        <div className="fig-surface absolute inset-x-10 top-7 bottom-0 rounded-t-xl px-4 pt-2 md:inset-x-12">
          {ABOVE.map((row) => (
            <Row key={row.rank} {...row} />
          ))}
          <div className="h-17" />
          <Row {...BELOW} />
        </div>
        <span className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent to-background to-92%" />

        <Buzz className="left-1 md:left-3" />
        <Buzz className="right-1 -scale-x-100 md:right-3" />
        <div className="fig-raised absolute inset-x-6 top-[122px] flex h-17 items-center gap-3 rounded-2xl px-4 md:inset-x-8">
          <span className="relative grid size-10 shrink-0 place-items-center font-display text-base font-bold text-foreground">
            <svg
              className="absolute inset-0 -rotate-90 fill-none stroke-3"
              role="presentation"
              viewBox="0 0 40 40"
            >
              <circle className="stroke-foreground/12" cx="20" cy="20" r="17" />
              <circle
                className="stroke-primary"
                cx="20"
                cy="20"
                r="17"
                strokeDasharray={`${RING * 0.78} ${RING}`}
                strokeLinecap="round"
              />
            </svg>
            3
          </span>
          <div className="min-w-0 leading-none">
            <div className="font-medium text-foreground">{t('you')}</div>
            <div className="mt-2 flex items-center gap-1 text-xs leading-none whitespace-nowrap text-primary">
              <RiseIcon
                className="fig-hop size-3"
                strokeWidth={2.5}
                style={{ '--d': '.5s' } as CSSProperties}
              />
              {t('climbed')}
            </div>
          </div>
          <span className="ml-auto font-medium text-foreground tabular-nums">
            840
          </span>
          <i
            className="fig-ping"
            style={{ '--d': '.4s', '--s': '1.05' } as CSSProperties}
          />
        </div>

        <div
          className="fig-raised fig-msg absolute right-6 bottom-4 flex items-center gap-2 rounded-full py-2.5 pr-4 pl-3 text-xs leading-none text-foreground md:right-8"
          style={{ '--t': '1.8s' } as CSSProperties}
        >
          <HeartIcon className="size-3.5 fill-primary text-primary" />
          {t('cheer')}
        </div>
      </div>
    </div>
  )
}

function Row({
  rank,
  name,
  points,
}: {
  rank: number
  name: string
  points: number
}) {
  return (
    <div className="flex h-11 items-center gap-3 text-muted-foreground tabular-nums">
      <span className="w-2.5">{rank}</span>
      <span className="grid size-6 place-items-center rounded-full bg-foreground/10 text-[11px] font-medium text-foreground">
        {name[0]}
      </span>
      {name}
      <span className="ml-auto">{points}</span>
    </div>
  )
}

function Buzz({ className }: { className: string }) {
  return (
    <svg
      className={cn(
        'absolute top-[138px] h-9 w-4 fill-none stroke-current stroke-[1.5] text-foreground/30',
        className,
      )}
      role="presentation"
      strokeLinecap="round"
      viewBox="0 0 16 36"
    >
      <path
        className="fig-lit"
        d="M13 8q-4 10 0 20"
        style={{ '--d': '.4s' } as CSSProperties}
      />
      <path
        className="fig-lit"
        d="M6 4q-6 14 0 28"
        opacity=".6"
        style={{ '--d': '.55s' } as CSSProperties}
      />
    </svg>
  )
}
