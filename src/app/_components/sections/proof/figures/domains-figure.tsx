import {
  HeartPulse,
  Landmark,
  type LucideIcon,
  Trophy,
  Truck,
  Wallet,
} from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const DOMAINS: {
  key: string
  icon: LucideIcon
  soft: string
  line?: string
  accent: string
}[] = [
  {
    key: 'fintech',
    icon: Wallet,
    soft: 'M0 6h58v7h-58zM0 21h84v4h-84zM0 32h66v4h-66zM8 50h94a8 8 0 0 1 8 8v14a8 8 0 0 1-8 8h-94a8 8 0 0 1-8-8v-14a8 8 0 0 1 8-8zM34 63h46v4h-46z',
    accent: 'm12 65 4 4 8-9',
  },
  {
    key: 'logistics',
    icon: Truck,
    soft: 'M0 68a6 6 0 1 0 12 0a6 6 0 1 0-12 0',
    line: 'M12 68h26q8 0 8-8v-10q0-8 8-8h26q8 0 8-8v-2',
    accent:
      'M88 32c-8-9-11-13-11-17a11 11 0 0 1 22 0c0 4-3 8-11 17zM85 15a3 3 0 1 0 6 0a3 3 0 1 0-6 0',
  },
  {
    key: 'health',
    icon: HeartPulse,
    soft: 'M0 66h26v4h-26zM42 66h26v4h-26zM84 66h26v4h-26z',
    line: 'M0 8h110M0 32h110M0 56h110',
    accent: 'M0 36h26l6-10 9 24 11-42 9 38 6-10h43',
  },
  {
    key: 'engagement',
    icon: Trophy,
    soft: 'M4 46h30v34h-30zM76 56h30v24h-30zM40 26h30v54h-30z',
    accent:
      'm55 2 3.5 7 7.7 1.1-5.6 5.4 1.3 7.6-6.9-3.6-6.9 3.6 1.3-7.6-5.6-5.4 7.7-1.1z',
  },
  {
    key: 'publicSector',
    icon: Landmark,
    soft: 'M12 14h40v5h-40zM12 28h56v4h-56zM12 39h48v4h-48zM12 50h28v4h-28z',
    line: 'M6 2h68a6 6 0 0 1 6 6v72h-80v-72a6 6 0 0 1 6-6z',
    accent: 'M66 62a14 14 0 1 0 28 0a14 14 0 1 0-28 0M74 62l4 4 8-8',
  },
]

export async function DomainsFigure() {
  const t = await getTranslations('proof.figures.domains')

  return (
    <div className="relative h-72 overflow-hidden px-6 pt-9 md:px-10">
      <div className="grid grid-cols-6 gap-2 sm:flex sm:gap-0">
        {DOMAINS.map(({ key, icon: Icon, soft, line, accent }, index) => (
          <div
            className="ak-fig-raised ak-domain"
            key={key}
            style={{ '--drop': `${index * 11}px` } as CSSProperties}
          >
            <div className="flex items-center gap-2">
              <Icon
                className="ak-lit size-4.5 shrink-0"
                strokeWidth={1.75}
                style={{ '--d': `${index * 0.2}s` } as CSSProperties}
              />
              {t(key)}
            </div>
            <svg
              className="mt-4 w-full max-w-28 fill-none stroke-[1.75] sm:mt-7"
              role="presentation"
              strokeLinecap="round"
              strokeLinejoin="round"
              viewBox="-2 0 114 84"
            >
              <path className="fill-foreground/14" d={soft} />
              {line && <path className="stroke-foreground/18" d={line} />}
              <path
                className="ak-hop stroke-primary"
                d={accent}
                style={{ '--d': `${0.1 + index * 0.2}s` } as CSSProperties}
              />
            </svg>
          </div>
        ))}
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-linear-to-b from-transparent to-background to-92%" />
    </div>
  )
}
