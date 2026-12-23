import { HeartPulse, Landmark, Trophy, Truck, Wallet } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const DOMAINS = [
  { key: 'fintech', icon: Wallet },
  { key: 'logistics', icon: Truck },
  { key: 'health', icon: HeartPulse },
  { key: 'engagement', icon: Trophy },
  { key: 'publicSector', icon: Landmark },
] as const

export async function DomainsFigure() {
  const t = await getTranslations('proof.figures.domains')

  return (
    <div className="relative h-72 overflow-hidden px-6 pt-14 md:px-10">
      <div className="flex">
        {DOMAINS.map(({ key, icon: Icon }, index) => (
          <div className="ak-domain" key={key}>
            <div
              className="ak-slab"
              style={{ '--d': `${index * 0.12}s` } as CSSProperties}
            >
              <Icon strokeWidth={1.25} />
              <span>{t(key)}</span>
            </div>
          </div>
        ))}
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-linear-to-b from-transparent to-background to-90%" />
    </div>
  )
}
