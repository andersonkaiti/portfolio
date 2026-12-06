import { GridRule } from '@components/ui/grid-rule'
import { LiveScope } from '@components/ui/live-scope'
import { MethodDiagram } from '@components/ui/method-diagram'
import { Reveal } from '@components/ui/reveal'
import {
  SectionHeader,
  SectionLabel,
  SectionTitle,
} from '@components/ui/section'
import { getTranslations } from 'next-intl/server'

const STEPS = ['s1', 's2', 's3'] as const

export async function StepsSection() {
  const t = await getTranslations('steps')

  return (
    <section
      id="method"
      className="scroll-mt-[120px] space-y-8 pt-14 pb-14 md:space-y-10 md:pt-20 md:pb-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <SectionHeader side="left">
          <div
            aria-hidden="true"
            className="flex flex-wrap items-center gap-x-4 gap-y-1"
          >
            <SectionLabel>{t('label')}</SectionLabel>
            <span className="h-4 w-px bg-border" />
            <SectionLabel>{t('headline')}</SectionLabel>
          </div>
          <SectionTitle className="sr-only">{t('title')}</SectionTitle>
        </SectionHeader>
      </div>

      <GridRule />

      <Reveal>
        <LiveScope>
          <MethodDiagram
            note={t('note')}
            labels={{
              diagram: t('diagram'),
              measuring: t('measuring'),
              before: t('before'),
              after: t('after'),
              beforeValue: t('beforeValue'),
              afterValue: t('afterValue'),
              guesswork: t('guesswork'),
              guessworkNote: t('guessworkNote'),
            }}
            steps={STEPS.map((key) => ({
              key,
              tag: t(`${key}.tag`),
              title: t(`${key}.title`),
              desc: t(`${key}.desc`),
            }))}
          />
        </LiveScope>
      </Reveal>
    </section>
  )
}
