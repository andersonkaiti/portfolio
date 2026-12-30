import { LiveScope } from '@components/ui/live-scope'
import { Reveal } from '@components/ui/reveal'
import {
  SectionHeader,
  SectionLabel,
  SectionTitle,
} from '@components/ui/section'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import { Suspense } from 'react'
import { DomainsFigure } from './figures/domains-figure'
import { OrganizationsFigure } from './figures/organizations-figure'
import { ProjectsFigure } from './figures/projects-figure'
import { YearsFigure } from './figures/years-figure'
import { GithubGraph } from './github-graph'
import { LoadingSkeleton } from './loading-skeleton'
import { ProofStat } from './proof-stat'

const STATS = [
  {
    key: 'stat1',
    span: 'md:col-span-2 lg:col-span-4',
    figure: OrganizationsFigure,
  },
  { key: 'stat2', span: 'lg:col-span-2', figure: YearsFigure },
  { key: 'stat3', span: 'lg:col-span-2', figure: ProjectsFigure },
  {
    key: 'stat4',
    span: 'md:col-span-2 lg:col-span-4',
    figure: DomainsFigure,
  },
] as const

export async function ProofSection() {
  const t = await getTranslations('proof')

  return (
    <section
      id="proof"
      className="scroll-mt-[120px] space-y-8 pt-14 pb-6 md:space-y-10 md:pt-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <SectionHeader side="left">
          <SectionLabel aria-hidden="true">{t('title')}</SectionLabel>
          <SectionTitle className="sr-only">{t('title')}</SectionTitle>
        </SectionHeader>
      </div>

      <div className="border-y border-border/70">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-px bg-border max-md:border-x max-md:border-border md:grid-cols-2 lg:grid-cols-6">
          {STATS.map(({ key, span, figure }, index) => (
            <Reveal key={key} solid delay={(index % 3) * 80} className={span}>
              <ProofStat
                figure={figure}
                value={key === 'stat2' ? undefined : t(`${key}Value`)}
                label={t(`${key}Label`)}
                note={t(`${key}Note`)}
              />
            </Reveal>
          ))}
        </div>
      </div>

      <div className="mx-auto w-full max-w-6xl px-6 pt-8 md:px-10">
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
    </section>
  )
}
