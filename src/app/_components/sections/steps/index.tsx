import { MethodProgress } from '@components/ui/method-progress'
import { Reveal } from '@components/ui/reveal'
import { SectionContainer, SectionTitle } from '@components/ui/section'
import { getTranslations } from 'next-intl/server'

const STEPS = ['s1', 's2', 's3'] as const

export async function StepsSection() {
  const t = await getTranslations('steps')

  return (
    <SectionContainer className="pt-8 pb-14 md:pb-20">
      <Reveal>
        <SectionTitle className="md:text-center">{t('title')}</SectionTitle>
      </Reveal>
      <Reveal>
        <p className="mx-auto mt-2 max-w-[44em] text-lg text-body md:text-center">
          {t('note')}
        </p>
      </Reveal>

      <MethodProgress
        className="mt-12 md:mt-16"
        steps={STEPS.map((key) => ({
          key,
          tag: t(`${key}.tag`),
          title: t(`${key}.title`),
          desc: t(`${key}.desc`),
        }))}
      />
    </SectionContainer>
  )
}
