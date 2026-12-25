import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const MONTHS = 27.5

const YEARS = [
  { year: 2025, month: 1.5 },
  { year: 2026, month: 13.5 },
]

const ROLES = [
  { key: 'funprev', from: 0, to: 12 },
  { key: 'solidTech', from: 14.5, to: 17 },
  { key: 'borebi', from: 17, to: MONTHS, current: true },
] as const

const at = (month: number) => `${(month / MONTHS) * 100}%`

export async function OrganizationsFigure() {
  const t = await getTranslations('proof.figures.organizations')
  const tPeriod = await getTranslations('experiences')

  return (
    <div className="relative h-60 overflow-hidden pt-9 pl-6 md:pl-10">
      <div className="relative h-full">
        {YEARS.map(({ year, month }) => (
          <div
            className="absolute inset-y-0 border-l border-foreground/12 pl-2 text-xs leading-none text-muted-foreground"
            key={year}
            style={{ left: at(month) }}
          >
            {year}
          </div>
        ))}

        <i
          className="fig-beam fig-sweep"
          style={{ '--x': '100%', '--t': '1.8s' } as CSSProperties}
        />
        <div className="relative space-y-3.5 pt-7">
          {ROLES.map((role) => {
            const current = 'current' in role

            return (
              <div key={role.key} style={{ marginLeft: at(role.from) }}>
                <div className="flex w-fit items-baseline gap-2 bg-background pr-2 text-[13px] leading-5 whitespace-nowrap max-sm:text-xs">
                  <span className="font-medium text-foreground">
                    {t(role.key)}
                  </span>
                  <span className="text-muted-foreground max-sm:hidden">
                    {tPeriod(`${role.key}.employmentPeriod`)}
                  </span>
                </div>
                <div
                  className={cn(
                    'mt-1.5 h-2.5 rounded-full',
                    current
                      ? 'rounded-r-none bg-linear-to-r from-primary to-transparent'
                      : 'bg-background bg-linear-to-r from-foreground/30 to-foreground/8',
                  )}
                  style={{
                    width: current
                      ? '100%'
                      : `${((role.to - role.from) / (MONTHS - role.from)) * 100}%`,
                  }}
                />
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}
