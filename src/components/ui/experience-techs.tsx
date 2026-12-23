import { Reveal } from '@components/ui/reveal'
import type { CSSProperties } from 'react'
import { TopicLogoImage } from '@/app/_components/sections/projects/topic-logo-image'
import type { TechLogo } from '@/app/_components/sections/projects/topic-to-logo'

export type ExperienceTechGroup = {
  id: string
  items: { skill: string; logo: TechLogo }[]
}

const ORDER = [
  'React',
  'Next.js',
  'TypeScript',
  'JavaScript',
  'Node.js',
  'Laravel',
  'PHP',
  'Inertia.js',
  'PostgreSQL',
  'MySQL',
  'Prisma',
  'Git',
]

export const TONE: Record<string, CSSProperties> = {
  Laravel: { '--tone-dark': 2.2 } as CSSProperties,
  MySQL: { '--tone-dark': 3 } as CSSProperties,
  Git: { '--tone-dark': 1.9 } as CSSProperties,
  JavaScript: { '--tone-dark': 1, '--tone-light': 0.7 } as CSSProperties,
}

const COLUMNS = 4

const rank = (skill: string) => {
  const index = ORDER.indexOf(skill)
  return index === -1 ? ORDER.length : index
}

export function ExperienceTechs({ groups }: { groups: ExperienceTechGroup[] }) {
  const seen = new Set<string>()
  const items = groups
    .flatMap((group) => group.items)
    .filter(({ logo }) => {
      const key = JSON.stringify(logo)
      return !seen.has(key) && seen.add(key)
    })
    .sort((a, b) => rank(a.skill) - rank(b.skill))

  return (
    <Reveal className="ak-tech-grid">
      <ul className="grid grid-cols-4 border border-border">
        {items.map(({ skill, logo }, index) => (
          <li
            key={skill}
            className="ak-tech group ak-dotcell"
            style={
              {
                '--i': (index % COLUMNS) + Math.floor(index / COLUMNS),
              } as CSSProperties
            }
          >
            <span className="ak-tech-logo" style={TONE[skill]}>
              <TopicLogoImage logo={logo} topic={skill} size={32} />
            </span>
            <span aria-hidden="true" className="ak-tech-name">
              {skill}
            </span>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}
