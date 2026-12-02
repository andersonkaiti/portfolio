import { Reveal } from '@components/ui/reveal'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { ArrowRight } from 'lucide-react'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties, ReactNode } from 'react'
import { PainLinks } from './pain-links'

function highlight(text: string, phrases: string[]): ReactNode[] {
  const parts: ReactNode[] = []
  let rest = text

  for (const phrase of phrases) {
    const at = rest.indexOf(phrase)

    if (at === -1) {
      continue
    }

    if (at > 0) {
      parts.push(rest.slice(0, at))
    }

    parts.push(
      <mark
        key={phrase}
        className="ak-mark"
        style={{ '--i': phrases.indexOf(phrase) } as CSSProperties}
      >
        {phrase}
      </mark>,
    )
    rest = rest.slice(at + phrase.length)
  }

  parts.push(rest)
  return parts
}

const SHIFTS = [40, 0, 96, 10, 52]

function WorryCard({
  index,
  children,
}: {
  index: number
  children: ReactNode
}) {
  return (
    <li
      data-aos="fade"
      data-pain-card
      style={
        {
          transitionDelay: `${index * 70}ms`,
          '--shift': `${SHIFTS[index]}px`,
        } as CSSProperties
      }
      suppressHydrationWarning
      className="relative flex cursor-default flex-col gap-2 border-t border-border pt-3 lg:w-fit lg:border-0 lg:pt-0 lg:in-[.ak-tree-left]:pr-5 lg:in-[.ak-tree-right]:pl-5"
    >
      <span
        className={cn(
          'ak-num w-fit text-[13px] tracking-[0.06em] text-muted-foreground dark:text-signal',
          jetBrainsMono.className,
        )}
      >
        {String(index + 1).padStart(2, '0')}
      </span>
      <span className="text-[16px] leading-[1.3] font-semibold tracking-[-0.01em] text-foreground lg:text-[18px]">
        <span className="ak-hover-mark">{children}</span>
      </span>
    </li>
  )
}

export async function PainSection() {
  const t = await getTranslations('pain')
  const tHero = await getTranslations('hero')
  const questions = [t('q1'), t('q2'), t('q3'), t('q4'), t('q5')]
  const phrases = t.raw('highlights') as string[]

  return (
    <section className="ak-pain my-10 py-12 md:my-14 md:py-16">
      <span aria-hidden="true" className="ak-halftone" />

      <div className="relative mx-auto grid w-full max-w-7xl gap-6 px-6 lg:grid-cols-[270px_minmax(0,1fr)_270px] lg:gap-x-16">
        <PainLinks />
        <div
          data-pain-center
          className="text-center lg:col-start-2 lg:row-start-1"
        >
          <Reveal>
            <h2 className="mx-auto max-w-[16em] text-balance text-[clamp(30px,3.6vw,44px)] leading-[1.08] font-bold tracking-[-0.03em]">
              {t('title')}
            </h2>
          </Reveal>

          <Reveal delay={80}>
            <p className="mx-auto mt-4 max-w-152 text-[clamp(18px,1.7vw,22px)] leading-[1.45] text-body">
              {highlight(t('subtitle'), phrases)}{' '}
              <span className="font-semibold text-foreground">
                {t('closing')}
              </span>
            </p>
          </Reveal>

          <Reveal delay={160} className="mt-6">
            <a
              href="#contact"
              className="ak-btn inline-flex h-11 items-center gap-2 rounded-full bg-signal px-5 text-[15px] font-semibold text-on-signal no-underline"
            >
              {tHero('cta')}
              <ArrowRight aria-hidden="true" className="size-4" />
            </a>
          </Reveal>
        </div>

        <ul className="ak-tree ak-tree-left m-0 grid list-none grid-cols-2 gap-3 p-0 [&>li:last-child:nth-child(odd)]:col-span-2 lg:col-start-1 lg:row-start-1 lg:flex lg:min-h-[470px] lg:flex-col lg:items-start lg:justify-between lg:gap-5">
          {questions.slice(0, 3).map((question, index) => (
            <WorryCard key={question} index={index}>
              {question}
            </WorryCard>
          ))}
        </ul>

        <ul className="ak-tree ak-tree-right m-0 grid list-none grid-cols-2 gap-3 p-0 [&>li:last-child:nth-child(odd)]:col-span-2 lg:col-start-3 lg:row-start-1 lg:flex lg:min-h-[470px] lg:flex-col lg:items-start lg:justify-around lg:gap-5">
          {questions.slice(3).map((question, index) => (
            <WorryCard key={question} index={index + 3}>
              {question}
            </WorryCard>
          ))}
        </ul>
      </div>
    </section>
  )
}
