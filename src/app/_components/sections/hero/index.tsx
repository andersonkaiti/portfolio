import { AsciiField } from '@components/ui/ascii-field'
import { countWords, WordReveal } from '@components/ui/word-reveal'
import { cn } from 'cn'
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
      className={cn('rise', className)}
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
      className="relative mx-auto flex w-full max-w-6xl scroll-mt-[150px] flex-col items-center px-6 pt-20 text-center md:px-10 lg:pt-36"
      id="hero"
    >
      <AsciiField className="ascii-field absolute inset-0 -z-10 size-full opacity-40 md:opacity-90" />
      <h1>
        <span className="block text-[22px] leading-tight font-semibold tracking-[-0.02em] sm:text-2xl">
          <WordReveal text={t('title')} />
        </span>{' '}
        <span className="mt-4 block max-w-[13em] text-balance font-display text-[clamp(36px,min(5vw,9vh),64px)] leading-[1.08] font-semibold tracking-[-0.035em]">
          <WordReveal text={t('headline')} offset={countWords(t('title'))} />{' '}
          <span className="whitespace-nowrap text-primary">
            <span aria-hidden="true" className="text-primary/55">
              {'</'}
            </span>
            <WordReveal
              text={t('headlineAccent')}
              offset={countWords(`${t('title')} ${t('headline')}`)}
            />
            <span aria-hidden="true" className="text-primary/55">
              {'>'}
            </span>
          </span>
        </span>
      </h1>

      <Rise delay={300}>
        <p className="mt-6 max-w-[34em] text-pretty text-[17px] leading-normal text-body">
          {t('subtitle')}
        </p>
      </Rise>

      <Rise delay={400} className="mt-8 flex flex-wrap justify-center gap-3">
        <a
          href="#contact"
          className="btn inline-flex h-12 items-center rounded-full bg-signal px-6 text-[15px] font-semibold text-on-signal no-underline"
        >
          {t('cta')}
        </a>

        <Link
          href={linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="btn inline-flex h-12 items-center rounded-full border border-foreground/25 bg-background px-6 text-[15px] font-semibold text-foreground no-underline hover:bg-foreground hover:text-background"
        >
          {t('linkedin')}
        </Link>
      </Rise>

      <div className="mt-14 w-full min-w-0 max-w-4xl text-left">
        <ReleaseFigure label={t('artLabel')} />
      </div>
    </header>
  )
}
