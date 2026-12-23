import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import type React from 'react'
import ReactMarkdown from 'react-markdown'
import { TopicLogoImage } from '@/app/_components/sections/projects/topic-logo-image'
import { getTopicLogo } from '@/app/_components/sections/projects/topic-to-logo'
import { ExperienceTechs, TONE } from './experience-techs'
import { Reveal } from './reveal'

export type ExperiencePositionItemType = {
  id: string
  title: string
  employmentPeriod: string
  employmentType?: string
  description?: string
  skills?: string[]
}

export type ExperienceItemType = {
  id: string
  companyName: string
  companyLogo?: string
  positions: ExperiencePositionItemType[]
  isCurrentEmployer?: boolean
}

export type WorkExperienceProps = React.HTMLAttributes<HTMLDivElement> & {
  experiences: ExperienceItemType[]
  heading: React.ReactNode
  subtitle: string
}

const toTopic = (skill: string) =>
  skill.toLowerCase().replace(/\.js$/, '').replace(/\s+/g, '-')

const withLogo = (skills: string[]) =>
  skills.flatMap((skill) => {
    const logo = getTopicLogo(toTopic(skill))
    return logo ? [{ skill, logo }] : []
  })

export function WorkExperience({
  experiences,
  heading,
  subtitle,
  className,
}: WorkExperienceProps) {
  const rows = experiences.flatMap((exp) =>
    exp.positions.map((pos) => ({ exp, pos })),
  )
  const groups = rows.map(({ pos }) => ({
    id: pos.id,
    items: withLogo(pos.skills ?? []),
  }))

  return (
    <div
      className={cn(
        'mx-auto grid max-w-6xl gap-px bg-border max-md:border-x max-md:border-border lg:grid-cols-[5fr_7fr]',
        className,
      )}
    >
      <div className="bg-background">
        <div className="flex flex-col gap-6 p-8 md:p-10 lg:sticky lg:top-28">
          <Reveal className="flex flex-col gap-6">
            <p
              aria-hidden="true"
              className="text-balance text-[clamp(24px,2.8vw,34px)] leading-[1.05] font-bold tracking-[-0.03em]"
            >
              {heading}
            </p>
            <p className="max-w-[26em] text-base leading-7 text-body">
              {subtitle}
            </p>
          </Reveal>
          <ExperienceTechs groups={groups} />
        </div>
      </div>

      <div className="grid gap-px bg-border">
        {rows.map(({ exp, pos }) => {
          const stack = withLogo(pos.skills ?? [])

          return (
            <div
              key={pos.id}
              className={cn(
                'group ak-dotcell relative overflow-hidden bg-background p-8 md:p-10',
                exp.isCurrentEmployer && 'ak-live-row',
              )}
            >
              <Reveal className="relative flex flex-col gap-4">
                <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                  <h3 className="text-[18px] leading-tight font-semibold tracking-[-0.015em]">
                    {pos.title}
                  </h3>
                  <p
                    className={cn(
                      'flex items-center gap-2.5 text-[14px] text-muted-foreground',
                      exp.isCurrentEmployer && 'text-foreground',
                      jetBrainsMono.className,
                    )}
                  >
                    {exp.isCurrentEmployer && (
                      <span
                        aria-hidden="true"
                        className="ak-pulse-dot block size-2 shrink-0 rounded-full bg-primary text-primary"
                      />
                    )}
                    {pos.employmentPeriod}
                  </p>
                </div>
                <p className="text-muted-foreground">{exp.companyName}</p>

                {pos.description && (
                  <div className="ak-prose">
                    <ReactMarkdown>{pos.description}</ReactMarkdown>
                  </div>
                )}

                {stack.length > 0 && (
                  <ul className="ak-stack">
                    {stack.map(({ skill, logo }) => (
                      <li key={skill} style={TONE[skill]}>
                        <TopicLogoImage logo={logo} topic="" size={18} />
                        {skill}
                      </li>
                    ))}
                  </ul>
                )}
              </Reveal>
            </div>
          )
        })}
      </div>
    </div>
  )
}
