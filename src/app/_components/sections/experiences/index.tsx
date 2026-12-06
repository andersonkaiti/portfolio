import { Reveal } from '@components/ui/reveal'
import {
  SectionHeader,
  SectionLabel,
  SectionTitle,
} from '@components/ui/section'
import { WorkExperience } from '@components/ui/work-experience'
import { getTranslations } from 'next-intl/server'
import { getWorkExperiences } from './experiences'

export async function ExperiencesSection() {
  const t = await getTranslations('experiences')
  const experiences = await getWorkExperiences()
  const title = t.rich('title', { accent: (chunks) => <span>{chunks}</span> })

  return (
    <section
      id="experiences"
      className="scroll-mt-[120px] space-y-8 py-14 md:space-y-10 md:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-6 md:px-10">
        <SectionHeader side="left">
          <SectionLabel aria-hidden="true">{t('label')}</SectionLabel>
          <SectionTitle className="sr-only">{title}</SectionTitle>
        </SectionHeader>
      </div>

      <div className="border-y border-border/70">
        <Reveal>
          <WorkExperience
            experiences={experiences}
            heading={title}
            subtitle={t('subtitle')}
          />
        </Reveal>
      </div>
    </section>
  )
}
