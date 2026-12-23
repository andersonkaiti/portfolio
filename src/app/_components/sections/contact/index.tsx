import { PanelFigure } from '@components/iso/panel-figure'
import { ExpandSection } from '@components/motion/expand-section'
import { TitleMorphSource } from '@components/motion/title-morph-source'
import { AnimatedText } from '@components/ui/animated-text'
import { Halftone } from '@components/ui/halftone'
import { Reveal } from '@components/ui/reveal'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'

export async function ContactSection() {
  const t = await getTranslations('footer')
  const tPages = await getTranslations('pages.nav')

  const email = t('values.email')
  const linkedinUrl = `https://www.linkedin.com/in/${t('values.linkedin')}/`
  const githubUrl = `https://github.com/${t('values.github')}`
  const whatsappUrl = `https://wa.me/${t('values.whatsapp').replace(/\D/g, '')}`

  const outlined =
    'ak-btn inline-flex min-h-12 items-center rounded-full border-[1.5px] border-on-signal px-7 text-base font-semibold text-on-signal no-underline hover:bg-on-signal hover:text-[#f4f4f5]'

  return (
    <ExpandSection
      id="contact"
      className="ak-on-signal relative scroll-mt-[120px] overflow-hidden bg-signal text-on-signal selection:bg-on-signal selection:text-signal"
    >
      <Halftone />
      <div className="relative mx-auto w-full max-w-6xl px-6 md:px-10 pt-20 pb-12">
        <Reveal>
          <AnimatedText
            as="h2"
            className="max-w-[11em] text-balance font-display text-[clamp(24px,2.8vw,36px)] leading-none font-bold tracking-[-0.035em]"
          >
            {t('title')}
          </AnimatedText>
        </Reveal>

        <Reveal delay={80}>
          <p className="mt-7 max-w-[30em] text-base leading-[1.45] text-[#2a3a12]">
            {t('subtitle')}
          </p>
        </Reveal>

        <Reveal delay={160} className="mt-10 flex flex-wrap gap-4">
          <a
            href={`mailto:${email}`}
            className="ak-btn inline-flex min-h-12 items-center rounded-full bg-on-signal px-7 text-base font-semibold text-[#f4f4f5] no-underline"
          >
            {t('emailCta')}
          </a>
          <a
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={outlined}
          >
            {t('rows.linkedin')}
          </a>
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className={outlined}
          >
            {t('whatsappCta')}
          </a>
        </Reveal>

        <Reveal delay={200} className="mt-8 flex flex-wrap gap-x-7 gap-y-2">
          <a
            href={githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-11 items-center text-[15px] underline underline-offset-4"
          >
            {t('rows.github')}
          </a>
        </Reveal>

        <Reveal
          delay={240}
          className="mt-16 max-w-[42em] border-t border-on-signal/30 pt-8 text-base text-[#2a3a12]"
        >
          <strong className="font-semibold text-on-signal">
            {t('psLabel')}
          </strong>{' '}
          {t('ps')}
        </Reveal>

        <div className="mt-14 flex flex-wrap items-center gap-x-6 gap-y-1 font-mono text-[15px] text-[#2a3a12]">
          <p>{t('tagline')}</p>
          <nav className="flex flex-wrap gap-x-5">
            {(['about', 'contact', 'privacy'] as const).map((page) => (
              <TitleMorphSource key={page} page={page}>
                <Link
                  href={`/${page}`}
                  className="inline-flex min-h-11 items-center underline underline-offset-4"
                >
                  {tPages(page)}
                </Link>
              </TitleMorphSource>
            ))}
          </nav>
        </div>
      </div>

      <PanelFigure className="mx-auto mb-10 block w-[300px] lg:absolute lg:top-1/2 lg:right-10 lg:z-10 lg:mx-0 lg:-mt-[230px] lg:mb-0 lg:w-[560px]" />
    </ExpandSection>
  )
}
