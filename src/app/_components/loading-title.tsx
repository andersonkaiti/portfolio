'use client'

import { TitleMorph } from '@components/motion/title-morph'
import { useTranslations } from 'next-intl'

type LoadingTitlePage = 'projects' | 'about' | 'contact' | 'privacy'

export function LoadingTitle({ page }: { page: LoadingTitlePage }) {
  const tPages = useTranslations('pages')
  const tProjects = useTranslations('projects')
  const title =
    page === 'projects' ? tProjects('title') : tPages(`${page}.title`)

  return (
    <TitleMorph page={page}>
      <div
        aria-hidden="true"
        className="font-display text-[clamp(28px,3.6vw,42px)] leading-[0.98] font-bold tracking-[-0.035em]"
      >
        {title}
      </div>
    </TitleMorph>
  )
}
