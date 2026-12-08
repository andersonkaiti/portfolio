import { AsciiField } from '@components/ui/ascii-field'
import { countWords, WordReveal } from '@components/ui/word-reveal'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'
import { ReleaseFigure } from './release-figure'

function Rise({
  delay,
  className,
  children,
}: {
  delay: number
  className?: string
  children: React.ReactNode
}) {
  return (
    <div
      className={cn('ak-rise', className)}
      style={{ '--d': delay } as CSSProperties}
    >
      {children}
    </div>
  )
}

export async function HeroSection() {
  const t = await getTranslations('hero')
  const tFooter = await getTranslations('footer')

  const linkedinUrl = `https://linkedin.com/in/${tFooter('values.linkedin')}`

  return (
    <header
      className="relative mx-auto flex w-full max-w-6xl scroll-mt-[150px] flex-col items-center gap-y-8 px-6 md:px-10 pt-16 pb-0 text-center lg:pt-32"
      id="hero"
    >
      <AsciiField className="ak-ascii-field absolute inset-0 -z-10 size-full opacity-40 md:opacity-90" />
      <div className="flex min-w-0 max-w-3xl flex-col items-center">
        <Rise delay={100}>
          <div
            className={cn(
              'inline-flex items-center gap-2.5 py-2 text-base text-body',
              jetBrainsMono.className,
            )}
          >
            <span className="ak-pulse-dot block size-2 rounded-full bg-primary text-primary" />
            {t('available')}
          </div>
        </Rise>

        <h1 className="mt-6 text-balance lg:mt-10 font-bold leading-[0.96] tracking-[-0.04em] text-[clamp(30px,min(4vw,6vh),48px)]">
          <WordReveal text={t('headlinePre')} />{' '}
          <span className="text-primary">
            <span aria-hidden="true" className="text-primary/55">
              {'<'}
            </span>
            <WordReveal
              text={t('headlineAccent')}
              offset={countWords(t('headlinePre'))}
            />
            <span aria-hidden="true" className="text-primary/55">
              {' />'}
            </span>
          </span>
        </h1>

        <Rise delay={300}>
          <p className="mx-auto mt-6 max-w-[34em] lg:mt-12 text-[clamp(15px,1.2vw,17px)] leading-[1.45] text-body">
            {t('subtitle')}
          </p>
        </Rise>

        <Rise
          delay={400}
          className="mt-8 flex flex-wrap justify-center gap-3 lg:mt-10"
        >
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
        </Rise>

        <Rise delay={500}>
          <p
            className={cn(
              'mt-6 text-[13px] text-muted-foreground',
              jetBrainsMono.className,
            )}
          >
            {t('note')}
          </p>
        </Rise>
      </div>

      <div className="w-full min-w-0 max-w-4xl text-left">
        <ReleaseFigure label={t('artLabel')} />
      </div>
    </header>
  )
}
