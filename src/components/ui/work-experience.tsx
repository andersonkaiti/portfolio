import { ExperienceTimeline } from '@components/ui/experience-timeline'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import type React from 'react'
import ReactMarkdown from 'react-markdown'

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
}

export function WorkExperience({
  experiences,
  className,
}: WorkExperienceProps) {
  const rows = experiences.flatMap((exp) =>
    exp.positions.map((pos) => ({ exp, pos })),
  )

  return (
    <ExperienceTimeline className={className}>
      {rows.map(({ exp, pos }, index) => (
        <div
          key={pos.id}
          className={cn(
            'relative grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-12 gap-y-4 border-b border-dash/35 py-9 last:border-b-0',
            exp.isCurrentEmployer && 'ak-live-row',
          )}
          data-aos="fade-up"
          data-aos-delay={index * 80}
          style={{ transitionDelay: `${index * 80}ms` }}
          suppressHydrationWarning
        >
          <span
            aria-hidden="true"
            data-timeline-stop=""
            className="ak-stop absolute top-[44px] -left-9"
          />
          <div>
            <h3 className="text-[22px] font-bold tracking-[-0.01em]">
              {pos.title}
            </h3>
            <p className="mt-1.5 text-muted-foreground">{exp.companyName}</p>
            <p
              className={cn(
                'mt-1 flex items-center gap-2.5 text-[15px] text-muted-foreground',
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

          {pos.description && (
            <div className="text-body [&_li]:leading-relaxed [&_strong]:font-medium [&_strong]:text-foreground [&_ul]:m-0 [&_ul]:flex [&_ul]:list-disc [&_ul]:flex-col [&_ul]:gap-2.5 [&_ul]:pl-5">
              <ReactMarkdown>{pos.description}</ReactMarkdown>
            </div>
          )}
        </div>
      ))}
    </ExperienceTimeline>
  )
}
