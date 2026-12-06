import { AnimatedText } from '@components/ui/animated-text'
import { Reveal } from '@components/ui/reveal'
import { getTranslations } from 'next-intl/server'

export async function RiskSection() {
  const t = await getTranslations('risk')

  return (
    <section className="mx-auto w-full max-w-6xl px-6 md:px-10 pt-10 pb-14 md:pb-20">
      <Reveal className="flex flex-wrap items-center justify-between gap-x-12 gap-y-6 rounded-3xl bg-signal p-8 text-on-signal md:p-12">
        <AnimatedText className="max-w-[40em] font-display text-[clamp(18px,1.9vw,22px)] leading-[1.12] font-bold tracking-[-0.02em]">
          {t('text')}
        </AnimatedText>
        <a
          href="#contact"
          className="ak-btn inline-flex min-h-12 items-center rounded-full bg-on-signal px-7 text-base font-semibold text-[#f4f4f5] no-underline"
        >
          {t('cta')}
        </a>
      </Reveal>
    </section>
  )
}
