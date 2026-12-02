import { Reveal } from '@components/ui/reveal'
import { countWords, WordReveal } from '@components/ui/word-reveal'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { ReleaseFigure } from './release-figure'

export async function HeroSection() {
  const t = await getTranslations('hero')
  const tFooter = await getTranslations('footer')

  const linkedinUrl = `https://linkedin.com/in/${tFooter('values.linkedin')}`

  return (
    <header
      className="mx-auto grid w-full max-w-7xl scroll-mt-[150px] items-center gap-x-6 gap-y-8 px-6 pt-16 pb-24 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)] lg:min-h-[calc(100svh-6rem)] lg:pt-40 lg:pb-32"
      id="hero"
    >
      <div className="min-w-0">
        <Reveal delay={100}>
          <div
            className={cn(
              'inline-flex items-center gap-2.5 py-2 text-base text-body',
              jetBrainsMono.className,
            )}
          >
            <span className="ak-pulse-dot block size-2 rounded-full bg-primary text-primary" />
            {t('available')}
          </div>
        </Reveal>

        <h1 className="mt-6 text-balance lg:mt-10 font-bold leading-[0.96] tracking-[-0.04em] text-[clamp(36px,min(4.2vw,6vh),60px)]">
          <WordReveal text={t('headlinePre')} />{' '}
          <span
            className="ak-underline-draw"
            style={{
              backgroundImage: 'linear-gradient(var(--signal), var(--signal))',
            }}
          >
            <WordReveal
              text={t('headlineAccent')}
              offset={countWords(t('headlinePre'))}
            />
          </span>
        </h1>

        <Reveal delay={300}>
          <p className="mt-6 max-w-[34em] lg:mt-12 text-[clamp(18px,1.9vw,23px)] leading-[1.45] text-body">
            {t('subtitle')}
          </p>
        </Reveal>

        <Reveal delay={400} className="mt-8 flex flex-wrap gap-3 lg:mt-12">
          <a
            href="#contact"
            className="ak-btn group inline-flex h-12 items-center gap-2 rounded-full bg-signal px-6 text-[15px] font-semibold text-on-signal no-underline"
          >
            {t('cta')}
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform duration-200 group-hover:translate-x-0.5"
            />
          </a>

          <Link
            href={linkedinUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="ak-btn inline-flex h-12 items-center gap-2 rounded-full border border-foreground/25 px-6 text-[15px] font-semibold text-foreground no-underline hover:bg-foreground hover:text-background"
          >
            {t('linkedin')}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </Link>
        </Reveal>

        <Reveal delay={500}>
          <p
            className={cn(
              'mt-6 text-[13px] text-muted-foreground',
              jetBrainsMono.className,
            )}
          >
            {t('note')}
          </p>
        </Reveal>
      </div>

      <div className="min-w-0">
        <ReleaseFigure label={t('artLabel')} />
      </div>
    </header>
  )
}
