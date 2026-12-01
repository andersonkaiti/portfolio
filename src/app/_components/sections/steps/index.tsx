import { Reveal } from '@components/ui/reveal'
import { SectionContainer, SectionTitle } from '@components/ui/section'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'

const STEPS = ['s1', 's2', 's3'] as const

export async function StepsSection() {
  const t = await getTranslations('steps')

  return (
    <SectionContainer className="pt-8 pb-14 md:pb-20">
      <Reveal>
        <SectionTitle>{t('title')}</SectionTitle>
      </Reveal>
      <Reveal>
        <p className="mt-2 max-w-[44em] text-lg text-body">{t('note')}</p>
      </Reveal>

      <ol className="mt-8 grid grid-cols-1 gap-8 md:mt-10 md:grid-cols-3 md:gap-6">
        {STEPS.map((key, index) => (
          <li key={key} className="h-full">
            <Reveal
              delay={index * 100}
              className="h-full border-t border-border pt-5 md:pt-6"
            >
              <div className="mb-7 flex items-center justify-between gap-4">
                <span
                  className={cn(
                    'text-sm font-medium tracking-[0.08em] text-primary',
                    jetBrainsMono.className,
                  )}
                >
                  {String(index + 1).padStart(2, '0')}
                </span>
                <span
                  className={cn(
                    'text-xs uppercase tracking-[0.12em] text-body',
                    jetBrainsMono.className,
                  )}
                >
                  {t(`${key}.tag`)}
                </span>
              </div>
              <h3 className="max-w-[14em] text-2xl font-bold leading-[1.05] tracking-[-0.02em] md:text-[28px]">
                {t(`${key}.title`)}
              </h3>
              <p className="mt-3 max-w-[28em] text-base leading-relaxed text-body md:text-lg">
                {t(`${key}.desc`)}
              </p>
            </Reveal>
          </li>
        ))}
      </ol>
    </SectionContainer>
  )
}
