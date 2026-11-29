import { ExperienceTimeline } from '@components/ui/experience-timeline'
import { Reveal } from '@components/ui/reveal'
import {
  SectionContainer,
  SectionHeader,
  SectionLabel,
  SectionTitle,
} from '@components/ui/section'
import { getTranslations } from 'next-intl/server'

const KEYS = ['s1', 's2', 's3', 's4', 's5', 's6'] as const

export async function SolutionsSection() {
  const t = await getTranslations('solutions')

  return (
    <SectionContainer id="solutions">
      <SectionHeader side="left">
        <SectionLabel aria-hidden="true">{t('title')}</SectionLabel>
        <SectionTitle className="sr-only">{t('title')}</SectionTitle>
      </SectionHeader>

      <ExperienceTimeline>
        {KEYS.map((key, index) => (
          <Reveal
            key={key}
            delay={index * 80}
            className="relative grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-12 gap-y-4 border-b border-dash/35 py-9 last:border-b-0"
          >
            <span
              aria-hidden="true"
              data-timeline-stop=""
              className="ak-stop absolute top-[44px] -left-9"
            />
            <h3 className="text-[22px] font-bold tracking-[-0.01em]">
              {t(`${key}.title`)}
            </h3>
            <p className="text-body">{t(`${key}.desc`)}</p>
          </Reveal>
        ))}
      </ExperienceTimeline>
    </SectionContainer>
  )
}
