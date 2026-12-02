import { MethodScroll } from '@components/ui/method-scroll'
import { Reveal } from '@components/ui/reveal'
import { SectionContainer, SectionTitle } from '@components/ui/section'
import { getTranslations } from 'next-intl/server'

const STEPS = ['s1', 's2', 's3'] as const
const SCENES = { s1: 'baseline', s2: 'build', s3: 'prove' } as const

export async function StepsSection() {
  const t = await getTranslations('steps')

  return (
    <SectionContainer className="pt-8 pb-14 md:pb-20">
      <MethodScroll
        header={
          <>
            <Reveal>
              <SectionTitle>{t('title')}</SectionTitle>
            </Reveal>
            <Reveal>
              <p className="mt-4 max-w-[34em] text-lg text-body">{t('note')}</p>
            </Reveal>
          </>
        }
        steps={STEPS.map((key) => ({
          key,
          tag: t(`${key}.tag`),
          title: t(`${key}.title`),
          desc: t(`${key}.desc`),
          scene: SCENES[key],
        }))}
      />
    </SectionContainer>
  )
}
