'use client'

import { TitleMorph } from '@components/motion/title-morph'
import { TitleMorphReturn } from '@components/motion/title-morph-return'
import { Reveal } from '@components/ui/reveal'
import type { IGithubRepository } from '@http/get-projects'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { ArrowLeft } from 'lucide-react'
import { AnimatePresence, MotionConfig, motion } from 'motion/react'
import Link from 'next/link'
import { useTranslations } from 'next-intl'
import { useAvailableTechs } from '../_hooks/use-available-techs'
import { useProjectFilters } from '../_hooks/use-project-filters'
import { Project } from './project'
import { ProjectsEmpty } from './projects-empty'
import { SearchInput } from './search-input'
import { TechFilter } from './tech-filter'

interface ProjectListProps {
  projects: IGithubRepository[]
}

export function ProjectList({ projects }: ProjectListProps) {
  const t = useTranslations('projects')
  const {
    q,
    setQ,
    tech,
    setTech,
    toggleTech,
    filteredProjects,
    clearFilters,
    hasActiveFilters,
  } = useProjectFilters(projects)
  const availableTechs = useAvailableTechs(projects)

  return (
    <div className="flex w-full flex-col gap-8">
      <Reveal>
        <TitleMorphReturn page="projects">
          <Link
            href="/"
            prefetch
            scroll={false}
            className={cn(
              'inline-flex min-h-11 items-center gap-2.5 text-sm text-muted-foreground no-underline transition-colors hover:text-foreground',
              jetBrainsMono.className,
            )}
          >
            <ArrowLeft className="size-[18px]" /> {t('backToHome')}
          </Link>
        </TitleMorphReturn>
      </Reveal>

      <TitleMorph page="projects">
        <h1 className="font-display text-[clamp(28px,3.6vw,42px)] leading-[0.98] font-bold tracking-[-0.035em]">
          {t('title')}
        </h1>
      </TitleMorph>
      <div className="flex w-full flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <span
          className={cn(
            'shrink-0 text-xs uppercase tracking-[0.14em] text-muted-foreground tabular-nums',
            jetBrainsMono.className,
          )}
        >
          {t('count', { count: filteredProjects.length })}
        </span>

        <div className="relative z-20 flex items-center gap-2 sm:max-w-md sm:flex-1">
          <SearchInput value={q} onChange={setQ} />

          <TechFilter
            availableTechs={availableTechs}
            selected={tech}
            onToggle={toggleTech}
          />
        </div>
      </div>
      {filteredProjects.length === 0 ? (
        hasActiveFilters ? (
          <ProjectsEmpty
            projects={projects}
            query={q}
            techs={tech}
            onClearQuery={() => setQ(null)}
            onRemoveTech={toggleTech}
            onTry={(topic) => {
              setQ(null)
              setTech([topic])
            }}
            onClearAll={clearFilters}
          />
        ) : (
          <p className="py-20 text-center text-base text-body">
            {t('noProjects')}
          </p>
        )
      ) : (
        <MotionConfig reducedMotion="user">
          <div className="mt-10 grid w-full grid-cols-[repeat(auto-fit,minmax(min(440px,100%),1fr))] gap-x-12 gap-y-[72px]">
            <AnimatePresence mode="popLayout">
              {filteredProjects.map((project) => (
                <motion.div
                  key={project.id}
                  layout
                  exit={{ opacity: 0, scale: 0.96 }}
                  transition={{
                    layout: { type: 'spring', stiffness: 380, damping: 40 },
                    opacity: { duration: 0.2 },
                    scale: { duration: 0.2 },
                  }}
                >
                  <Project
                    {...project}
                    demoLabel={t('demo')}
                    codeLabel={t('code')}
                  />
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </MotionConfig>
      )}
    </div>
  )
}
