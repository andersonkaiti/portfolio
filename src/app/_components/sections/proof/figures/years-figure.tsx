import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const MILESTONES = [2026, 2025, 2024, 2022] as const
const TONES = ['', 'opacity-85', 'opacity-65', 'opacity-50']

export async function YearsFigure() {
  const t = await getTranslations('proof.figures.years')

  return (
    <div className="relative h-60 overflow-hidden px-6 pt-9 md:px-10">
      {MILESTONES.map((year, index) => (
        <div
          className={cn(
            'flex items-center gap-4 px-4',
            index === 0
              ? 'ak-fig-raised relative z-10 h-16 rounded-xl'
              : 'h-11 text-muted-foreground',
            TONES[index],
          )}
          key={year}
        >
          <span
            className={cn(
              'ak-lit w-14 font-display text-[22px] leading-none font-bold tracking-[-0.03em] tabular-nums',
              index === 0 && 'text-primary',
            )}
            style={
              {
                '--d': `${(MILESTONES.length - 1 - index) * 0.22}s`,
              } as CSSProperties
            }
          >
            {year}
          </span>
          <span
            className={cn(
              'text-[13px] leading-[1.3]',
              index === 0 && 'text-foreground',
            )}
          >
            {t(`y${year}`)}
          </span>
          {index === 0 && (
            <i
              className="ak-ping"
              style={{ '--d': '.85s', '--s': '1.08' } as CSSProperties}
            />
          )}
        </div>
      ))}
    </div>
  )
}
