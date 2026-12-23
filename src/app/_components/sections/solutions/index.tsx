import { FigureCard } from '@components/ui/figure-card'
import {
  SectionHeader,
  SectionLabel,
  SectionTitle,
} from '@components/ui/section'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { ComponentType } from 'react'
import { AuthFigure } from './figures/auth-figure'
import { DeliveryFigure } from './figures/delivery-figure'
import { PixFigure } from './figures/pix-figure'
import { RankingFigure } from './figures/ranking-figure'
import { RealtimeFigure } from './figures/realtime-figure'
import { ValidationFigure } from './figures/validation-figure'

interface Item {
  key: string
  span: string
  figure: ComponentType
  tall?: boolean
}

const ITEMS: Item[] = [
  {
    key: 's1',
    span: 'md:col-span-2 lg:col-span-4',
    figure: ValidationFigure,
  },
  {
    key: 's2',
    span: 'md:col-span-2 lg:col-span-2 lg:row-span-2',
    figure: RealtimeFigure,
    tall: true,
  },
  { key: 's3', span: 'lg:col-span-2', figure: RankingFigure },
  { key: 's4', span: 'lg:col-span-2', figure: PixFigure },
  { key: 's5', span: 'lg:col-span-3', figure: DeliveryFigure },
  { key: 's6', span: 'lg:col-span-3', figure: AuthFigure },
]

export async function SolutionsSection() {
  const t = await getTranslations('solutions')

  return (
    <section
      id="solutions"
      className="scroll-mt-[120px] space-y-8 py-14 md:space-y-10 md:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <SectionHeader side="left">
          <SectionLabel aria-hidden="true">{t('title')}</SectionLabel>
          <SectionTitle className="sr-only">{t('title')}</SectionTitle>
        </SectionHeader>
      </div>

      <div className="border-y border-border/70">
        <div className="mx-auto grid max-w-6xl grid-cols-1 gap-px bg-border max-md:border-x max-md:border-border md:grid-cols-2 lg:grid-cols-6">
          {ITEMS.map(({ key, span, figure: Figure, tall }) => (
            <FigureCard className={span} key={key}>
              <div
                aria-hidden="true"
                className={cn(
                  'relative flex select-none flex-col *:w-full',
                  tall && 'flex-1',
                )}
              >
                <Figure />
              </div>
              <div className="ak-figure-text">
                <h3 className="inline font-sans font-semibold text-foreground">
                  {t(`${key}.title`)}.
                </h3>{' '}
                <p className="inline text-muted-foreground">
                  {t(`${key}.desc`)}
                </p>
              </div>
            </FigureCard>
          ))}
        </div>
      </div>
    </section>
  )
}
