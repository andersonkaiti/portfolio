import { Particles } from '@components/ui/particles'
import { Reveal } from '@components/ui/reveal'
import { SectionContainer, SectionTitle } from '@components/ui/section'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'
import particles from './particles.png'

const INCLUDES = ['i1', 'i2', 'i3', 'i4', 'i5', 'i6'] as const

const ROWS = [
  ['openTo', 'formatValue'],
  ['languages', 'languagesValue'],
] as const

export async function WorkSection() {
  const t = await getTranslations('work')

  return (
    <SectionContainer id="work" className="relative">
      <Particles
        art={particles}
        className="top-0 right-0 h-28 w-48 md:w-96 lg:h-92 xl:w-128"
      />
      <div>
        <Reveal>
          <SectionTitle>{t('title')}</SectionTitle>
        </Reveal>

        <div className="mt-9">
          <Reveal className="flex flex-wrap gap-x-6 gap-y-1 border-b border-dotted border-dash/80 py-5 last:border-b-0">
            <span
              className={cn('w-[110px] pt-1 text-sm text-muted-foreground')}
            >
              {t('includes')}
            </span>
            <ul className="flex min-w-[200px] flex-1 flex-col gap-1.5 font-medium">
              {INCLUDES.map((item, index) => (
                <li key={item} className="flex gap-2.5">
                  <svg
                    aria-hidden="true"
                    className="tick mt-[5px] size-[18px] shrink-0 text-primary"
                    fill="none"
                    stroke="currentColor"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.6"
                    style={{ '--i': index } as CSSProperties}
                    viewBox="0 0 24 24"
                  >
                    <path d="M4 12.5l5 5L20 6.5" pathLength="1" />
                  </svg>
                  {t(item)}
                </li>
              ))}
            </ul>
          </Reveal>
          {ROWS.map(([label, value], index) => (
            <Reveal
              key={label}
              delay={index * 80}
              className="flex flex-wrap gap-x-6 gap-y-1 border-b border-dotted border-dash/80 py-5 last:border-b-0"
            >
              <span
                className={cn('w-[110px] pt-1 text-sm text-muted-foreground')}
              >
                {t(label)}
              </span>
              <span className="min-w-[200px] flex-1 font-medium">
                {t(value)}
              </span>
            </Reveal>
          ))}
        </div>
      </div>
    </SectionContainer>
  )
}
