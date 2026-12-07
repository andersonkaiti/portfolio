import { TopicLogoImage } from '@/app/_components/sections/projects/topic-logo-image'
import type { TechLogo } from '@/app/_components/sections/projects/topic-to-logo'

export type ExperienceTechGroup = {
  id: string
  items: { skill: string; logo: TechLogo }[]
}

export function ExperienceTechs({ groups }: { groups: ExperienceTechGroup[] }) {
  const seen = new Set<string>()
  const items = groups
    .flatMap((group) => group.items)
    .filter(({ logo }) => {
      const key = JSON.stringify(logo)
      return !seen.has(key) && seen.add(key)
    })

  return (
    <ul className="grid min-h-[5.5rem] grid-cols-4 content-start border border-border">
      {items.map(({ skill, logo }) => (
        <li key={skill} title={skill} className="ak-tech group ak-dotcell">
          <span className="ak-tech-logo">
            <TopicLogoImage logo={logo} topic={skill} size={32} />
          </span>
        </li>
      ))}
    </ul>
  )
}
