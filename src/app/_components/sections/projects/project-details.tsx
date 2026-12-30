import { IconBrandGithub } from '@tabler/icons-react'
import { formatTitle } from '@utils/format-title'
import { formatTopic } from '@utils/format-topic'
import { cn } from 'cn'
import dayjs from 'dayjs'
import 'dayjs/locale/pt-br'
import { ArrowUpRight } from 'lucide-react'
import { useLocale } from 'next-intl'
import { TopicLogoImage } from './topic-logo-image'
import { getTopicLogo } from './topic-to-logo'

const VISIBLE_TOPICS = 6

const BUTTON =
  'btn inline-flex h-10 items-center gap-2 rounded-full px-5 text-sm font-semibold no-underline'

interface ProjectDetailsProps {
  name: string
  description: string | null
  topics: string[]
  homepage: string | null
  repoUrl: string
  updatedAt: Date | string
  demoLabel: string
  codeLabel: string
  as?: 'h2' | 'h3'
  size?: 'md' | 'lg'
}

export function ProjectDetails({
  name,
  description,
  topics,
  homepage,
  repoUrl,
  updatedAt,
  demoLabel,
  codeLabel,
  as: Heading = 'h3',
  size = 'md',
}: ProjectDetailsProps) {
  const isPortuguese = useLocale() === 'pt-BR'
  const title = formatTitle(name)
  const updated = dayjs(updatedAt)
  const techs = topics.flatMap((topic) => {
    const logo = getTopicLogo(topic)
    return logo ? [{ topic, logo }] : []
  })
  const visible = techs.slice(0, VISIBLE_TOPICS)
  const hidden = techs
    .slice(VISIBLE_TOPICS)
    .map(({ topic }) => formatTopic(topic))

  return (
    <div className="flex flex-col">
      <time
        dateTime={updated.format('YYYY-MM')}
        className="text-sm text-muted-foreground"
      >
        {isPortuguese
          ? updated.locale('pt-br').format('MMM[.] YYYY')
          : updated.format('MMM YYYY')}
      </time>

      <Heading
        className={cn(
          'mt-1.5 leading-[1.15] font-semibold tracking-[-0.02em]',
          size === 'lg' ? 'text-[24px]' : 'text-xl',
        )}
      >
        {title}
      </Heading>

      {description && (
        <p className="mt-3 max-w-[38em] text-base leading-relaxed text-body">
          {description}
        </p>
      )}

      {techs.length > 0 && (
        <ul className="mt-5 flex list-none flex-wrap gap-1.5 p-0">
          {visible.map(({ topic, logo }) => (
            <li key={topic} className="chip">
              <TopicLogoImage logo={logo} topic={topic} size={14} />
              {formatTopic(topic)}
            </li>
          ))}
          {hidden.length > 0 && (
            <li
              title={hidden.join(', ')}
              className="inline-flex h-7 items-center rounded-full border border-dashed border-border px-2.5 text-[13px] text-muted-foreground"
            >
              +{hidden.length}
              <span className="sr-only">: {hidden.join(', ')}</span>
            </li>
          )}
        </ul>
      )}

      <div className="mt-6 flex flex-wrap gap-2">
        {homepage && (
          <a
            href={homepage}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`${demoLabel} — ${title}`}
            className={cn(BUTTON, 'bg-foreground text-background')}
          >
            {demoLabel}
            <ArrowUpRight aria-hidden="true" className="size-4" />
          </a>
        )}
        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${codeLabel} — ${title}`}
          className={cn(
            BUTTON,
            'border border-foreground/20 text-foreground hover:bg-foreground hover:text-background',
          )}
        >
          <IconBrandGithub aria-hidden="true" className="size-4" />
          {codeLabel}
        </a>
      </div>
    </div>
  )
}
