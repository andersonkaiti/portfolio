import { LiveScope } from '@components/ui/live-scope'
import { Reveal } from '@components/ui/reveal'
import { SectionContainer, SectionTitle } from '@components/ui/section'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { GithubGraph } from './github-graph'
import { LoadingSkeleton } from './loading-skeleton'
import { ProofStat } from './proof-stat'

const STATS = ['stat1', 'stat2', 'stat3', 'stat4'] as const

export async function ProofSection() {
  const t = await getTranslations('proof')

  return (
    <SectionContainer id="proof" className="space-y-12 pb-6">
      <Reveal>
        <SectionTitle>{t('title')}</SectionTitle>
      </Reveal>

      <div className="grid grid-cols-2 gap-x-8 gap-y-10 lg:grid-cols-4">
        {STATS.map((stat, index) => (
          <ProofStat
            key={stat}
            index={index}
            value={t(`${stat}Value`)}
            label={t(`${stat}Label`)}
            note={t(`${stat}Note`)}
          />
        ))}
      </div>

      <div className="pt-8">
        <Reveal>
          <h3
            className={cn(
              'text-sm font-medium uppercase tracking-[0.04em] text-muted-foreground',
              jetBrainsMono.className,
            )}
          >
            {t('consistency')}
          </h3>
        </Reveal>

        <Reveal className="mt-6">
          <LiveScope className="space-y-8">
            <Suspense fallback={<LoadingSkeleton />}>
              <GithubGraph />
            </Suspense>
          </LiveScope>
        </Reveal>
      </div>
    </SectionContainer>
  )
}
