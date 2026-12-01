import { ProjectPlaceholder } from '@components/ui/project-placeholder'
import { ProjectReveal } from '@components/ui/project-reveal'
import type { IGithubRepository } from '@http/get-projects'
import { formatTitle } from '@utils/format-title'
import { getPreviewSrc } from '@utils/get-preview-src'
import { cn } from 'cn'
import { ProjectDetails } from '../../_components/sections/projects/project-details'
import { ProjectPreview } from './project-preview'

interface ProjectProps extends IGithubRepository {
  demoLabel: string
  codeLabel: string
}

export function Project({
  name,
  description,
  homepage,
  html_url,
  topics,
  updated_at,
  demoLabel,
  codeLabel,
}: ProjectProps) {
  const previewSrc = getPreviewSrc(homepage)

  return (
    <ProjectReveal
      imageRadius={16}
      className="ak-project flex flex-col gap-5"
      image={
        <div
          className={cn(
            'ak-project-frame group/card relative aspect-16/10 overflow-hidden rounded-2xl bg-ph',
            previewSrc && homepage && 'border border-border',
          )}
        >
          {previewSrc && homepage ? (
            <ProjectPreview
              src={previewSrc}
              alt={`${formatTitle(name)} preview`}
              href={homepage}
              bleed={false}
            />
          ) : (
            <ProjectPlaceholder />
          )}
        </div>
      }
    >
      <ProjectDetails
        name={name}
        description={description}
        topics={topics}
        homepage={homepage}
        repoUrl={html_url}
        updatedAt={updated_at}
        demoLabel={demoLabel}
        codeLabel={codeLabel}
        as="h2"
      />
    </ProjectReveal>
  )
}
