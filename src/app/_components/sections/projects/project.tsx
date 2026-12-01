import { ProjectPlaceholder } from '@components/ui/project-placeholder'
import { ProjectReveal } from '@components/ui/project-reveal'
import type { IGithubRepository } from '@http/get-projects'
import { formatTitle } from '@utils/format-title'
import { getPreviewSrc } from '@utils/get-preview-src'
import { cn } from 'cn'
import { ProjectPreview } from '../../../projects/_components/project-preview'
import { ProjectDetails } from './project-details'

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
      imageRadius={12}
      className="ak-project grid grid-cols-[repeat(auto-fit,minmax(min(420px,100%),1fr))] items-center gap-x-12 gap-y-8 py-10"
      image={
        <div
          className={cn(
            'ak-project-frame group/card relative aspect-16/10 overflow-hidden rounded-xl bg-ph',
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
        size="lg"
      />
    </ProjectReveal>
  )
}
