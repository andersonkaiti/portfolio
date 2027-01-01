import { Particles } from '@components/ui/particles'
import { Reveal } from '@components/ui/reveal'
import { SectionTitle } from '@components/ui/section'
import { getTranslations } from 'next-intl/server'
import { FaqItem } from './faq-item'
import particles from './particles.png'

const ITEMS = ['1', '2', '3', '4', '5', '6'] as const

export async function FaqSection() {
  const t = await getTranslations('faq')

  return (
    <section
      id="faq"
      className="relative mx-auto w-full max-w-6xl scroll-mt-[120px] px-6 md:px-10 py-14 md:py-20"
    >
      <Particles
        art={particles}
        className="top-0 right-0 h-28 w-48 md:w-96 lg:top-auto lg:right-auto lg:bottom-0 lg:left-0 lg:h-100 lg:rotate-180 xl:w-128"
      />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] items-start gap-12">
        <Reveal>
          <SectionTitle>{t('title')}</SectionTitle>
        </Reveal>

        <div>
          {ITEMS.map((n, index) => (
            <Reveal
              key={n}
              delay={index * 60}
              className="[&:last-child>*]:border-b-0"
            >
              <FaqItem question={t(`q${n}`)} answer={t(`a${n}`)} />
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
