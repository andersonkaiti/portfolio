'use client'

import { HubDeco } from '@components/iso/hub-deco'
import { Skeleton } from '@components/ui/skeleton'
import type { InfoPageKey, InfoPageSection } from '@lib/agents/content'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { useTranslations } from 'next-intl'
import { LoadingTitle } from './loading-title'

const PAGES: InfoPageKey[] = ['about', 'contact', 'privacy']
const CONTACT_LINKS = ['email', 'whatsapp', 'linkedin', 'github'] as const

function TextBars({ text, className }: { text: string; className?: string }) {
  return (
    <p className={cn('ak-skeleton-text', className)}>
      <span>{text}</span>
    </p>
  )
}

export function InfoPageLoading({ page }: { page: InfoPageKey }) {
  const t = useTranslations('pages')
  const sections = t.raw(`${page}.sections`) as InfoPageSection[]

  return (
    <div
      aria-busy="true"
      className="relative mx-auto w-full max-w-6xl px-6 md:px-10 pt-[72px] pb-28"
    >
      <HubDeco
        skeleton
        className="mx-auto -mb-2 block w-60 lg:absolute lg:top-6 lg:right-6 lg:z-10 lg:mx-0 lg:mb-0 lg:w-[340px]"
      />

      <div aria-hidden="true" className="flex max-w-3xl flex-col gap-8">
        <div
          className={cn(
            'flex min-h-11 items-center gap-2.5 text-sm',
            jetBrainsMono.className,
          )}
        >
          <Skeleton className="size-[18px] rounded-full bg-skeleton" />
          <TextBars text={t('home')} />
        </div>

        <LoadingTitle page={page} />

        <TextBars
          text={t(`${page}.lead`)}
          className="max-w-[34em] text-[clamp(15px,1.2vw,17px)] leading-[1.45]"
        />

        {page === 'contact' && (
          <div className="flex flex-wrap gap-3">
            {CONTACT_LINKS.map((link) => (
              <Skeleton
                key={link}
                className="inline-flex min-h-12 items-center rounded-full border-[1.5px] border-transparent bg-skeleton px-6 text-base font-semibold text-transparent select-none"
              >
                {t(`contactLinks.${link}`)}
              </Skeleton>
            ))}
          </div>
        )}

        {sections.map(({ heading, body }) => (
          <div
            key={heading}
            className="flex flex-col gap-4 border-t border-dash/35 pt-8"
          >
            <TextBars
              text={heading}
              className="font-display text-lg leading-tight font-bold tracking-[-0.02em]"
            />
            {body.map((paragraph) => (
              <TextBars
                key={paragraph}
                text={paragraph}
                className="max-w-[40em] text-base leading-[1.6]"
              />
            ))}
          </div>
        ))}

        <div
          className={cn(
            'flex flex-wrap gap-x-6 gap-y-2 border-t border-dash/35 pt-8 text-sm',
            jetBrainsMono.className,
          )}
        >
          {PAGES.filter((other) => other !== page).map((other) => (
            <div key={other} className="flex min-h-11 items-center">
              <TextBars text={t(`nav.${other}`)} />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
