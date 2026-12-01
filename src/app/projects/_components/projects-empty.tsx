'use client'

import { CactusFigure } from '@components/iso/cactus-figure'
import { Button } from '@components/ui/button'
import type { IGithubRepository } from '@http/get-projects'
import { jetBrainsMono } from '@lib/fonts'
import { getTopicDisplayName } from '@utils/get-topic-display-name'
import { cn } from 'cn'
import { X } from 'lucide-react'
import { useTranslations } from 'next-intl'
import { useMemo } from 'react'
import { TopicLogoImage } from './topic-logo-image'
import { getTopicLogo } from './topic-to-logo'

const SUGGESTIONS = 4

const CHIP =
  'inline-flex h-9 items-center gap-2 rounded-full border border-border px-3.5 text-[13px] text-body transition-colors hover:bg-accent hover:text-foreground'

interface ProjectsEmptyProps {
  projects: IGithubRepository[]
  query: string
  techs: string[]
  onClearQuery: () => void
  onRemoveTech: (topic: string) => void
  onTry: (topic: string) => void
  onClearAll: () => void
}

export function ProjectsEmpty({
  projects,
  query,
  techs,
  onClearQuery,
  onRemoveTech,
  onTry,
  onClearAll,
}: ProjectsEmptyProps) {
  const t = useTranslations('projects')

  const suggestions = useMemo(() => {
    const counts = new Map<string, number>()

    for (const project of projects) {
      for (const topic of project.topics) {
        if (getTopicLogo(topic) && !techs.includes(topic)) {
          counts.set(topic, (counts.get(topic) ?? 0) + 1)
        }
      }
    }

    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, SUGGESTIONS)
      .map(([topic]) => topic)
  }, [projects, techs])

  const techList = techs.map(getTopicDisplayName).join(', ')
  const title = query
    ? t('emptyQuery', { query })
    : t('emptyTech', { techs: techList })

  return (
    <div className="mt-10 flex flex-col items-center rounded-2xl border border-dashed border-border px-6 pt-8 pb-14 text-center md:pb-20">
      <CactusFigure className="-my-4 w-[300px] md:-my-8 md:w-[420px]" />
      <p className="mt-2 max-w-[24em] text-balance font-display text-2xl leading-[1.15] font-bold tracking-[-0.02em] md:text-[28px]">
        {title}
      </p>
      <p className="mt-3 max-w-[34em] text-base text-body">{t('emptyHint')}</p>

      <div className="mt-7 flex flex-wrap justify-center gap-2">
        {query && (
          <button
            type="button"
            onClick={onClearQuery}
            aria-label={t('removeFilter', { name: query })}
            className={cn(CHIP, jetBrainsMono.className)}
          >
            “{query}”
            <X aria-hidden="true" className="size-3.5" />
          </button>
        )}
        {techs.map((topic) => {
          const logo = getTopicLogo(topic)
          const name = getTopicDisplayName(topic)

          return (
            <button
              key={topic}
              type="button"
              onClick={() => onRemoveTech(topic)}
              aria-label={t('removeFilter', { name })}
              className={CHIP}
            >
              {logo && <TopicLogoImage logo={logo} topic={topic} size={14} />}
              {name}
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )
        })}
      </div>

      {suggestions.length > 0 && (
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          <span
            className={cn(
              'mr-1 text-xs uppercase tracking-[0.14em] text-muted-foreground',
              jetBrainsMono.className,
            )}
          >
            {t('emptyTry')}
          </span>
          {suggestions.map((topic) => {
            const logo = getTopicLogo(topic)

            return (
              <button
                key={topic}
                type="button"
                onClick={() => onTry(topic)}
                className={CHIP}
              >
                {logo && <TopicLogoImage logo={logo} topic={topic} size={14} />}
                {getTopicDisplayName(topic)}
              </button>
            )
          })}
        </div>
      )}

      <Button variant="outline" size="sm" className="mt-8" onClick={onClearAll}>
        {t('clearFilters')}
      </Button>
    </div>
  )
}
