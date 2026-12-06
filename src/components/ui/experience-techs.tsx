'use client'

import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useEffect, useMemo, useState } from 'react'
import { TopicLogoImage } from '@/app/_components/sections/projects/topic-logo-image'
import type { TechLogo } from '@/app/_components/sections/projects/topic-to-logo'

export type ExperienceTechGroup = {
  id: string
  items: { skill: string; logo: TechLogo }[]
}

export function ExperienceTechs({ groups }: { groups: ExperienceTechGroup[] }) {
  const reduce = useReducedMotion()
  const [active, setActive] = useState<string[]>(() =>
    groups[0] ? [groups[0].id] : [],
  )

  useEffect(() => {
    const desktop = window.matchMedia('(min-width: 1024px)')
    if (!desktop.matches) {
      setActive(groups.map((g) => g.id))
      return
    }

    const rows = document.querySelectorAll<HTMLElement>('[data-exp-row]')
    const visible = new Set<string>()

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = (entry.target as HTMLElement).dataset.expRow
          if (!id) continue
          if (entry.isIntersecting) visible.add(id)
          else visible.delete(id)
        }
        if (visible.size > 0) {
          setActive(groups.map((g) => g.id).filter((id) => visible.has(id)))
        }
      },
      { rootMargin: '-38% 0px -38% 0px' },
    )

    for (const row of rows) observer.observe(row)
    return () => observer.disconnect()
  }, [groups])

  const items = useMemo(() => {
    const seen = new Set<string>()
    return groups
      .filter((g) => active.includes(g.id))
      .flatMap((g) => g.items)
      .filter(({ logo }) => {
        const key = JSON.stringify(logo)
        return !seen.has(key) && seen.add(key)
      })
  }, [groups, active])

  return (
    <ul className="grid min-h-[5.5rem] grid-cols-4 content-start border border-border">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map(({ skill, logo }, index) => (
          <motion.li
            key={skill}
            layout
            title={skill}
            className="ak-tech group ak-dotcell"
            initial={{ opacity: 0, scale: 0.7 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.7 }}
            transition={{
              duration: reduce ? 0 : 0.35,
              delay: reduce ? 0 : index * 0.04,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            <span className="ak-tech-logo">
              <TopicLogoImage logo={logo} topic={skill} size={32} />
            </span>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  )
}
