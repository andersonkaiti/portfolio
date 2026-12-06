import { RiffleDeco } from '@components/iso/riffle-deco'
import { PageTransition } from '@components/motion/page-transition'
import { Reveal } from '@components/ui/reveal'
import { getProjects } from '@http/get-projects'
import { SITE_URL } from '@lib/agents/site'
import type { Metadata } from 'next'
import Link from 'next/link'
import { getTranslations } from 'next-intl/server'
import { NuqsAdapter } from 'nuqs/adapters/next/app'
import { ProjectList } from './_components/project-list'

export const instant = false

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations('metadata.projects')

  return {
    title: t('title'),
    description: t('description'),
    alternates: {
      canonical: `${SITE_URL}/projects`,
    },
    openGraph: {
      title: t('title'),
      description: t('description'),
      url: `${SITE_URL}/projects`,
    },
  }
}

export default async function ProjectsPage() {
  const [projects, t] = await Promise.all([
    getProjects(),
    getTranslations('projects'),
  ])

  return (
    <PageTransition>
      <NuqsAdapter>
        <main className="relative mx-auto w-full max-w-6xl px-6 md:px-10 pt-[72px] pb-28">
          <RiffleDeco
            interactive
            className="absolute top-6 right-6 z-10 hidden w-[300px] lg:block"
          />

          <ProjectList projects={projects} />
        </main>

        <section className="relative overflow-hidden bg-signal text-on-signal selection:bg-on-signal selection:text-signal">
          <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-12 gap-y-8 px-6 md:px-10 py-22">
            <Reveal>
              <h2 className="max-w-[12em] text-balance font-display text-[clamp(22px,2.4vw,30px)] leading-none font-bold tracking-[-0.035em]">
                {t('ctaTitle')}
              </h2>
            </Reveal>
            <Reveal delay={80}>
              <Link
                href="/#contact"
                className="ak-btn inline-flex min-h-12 items-center rounded-full bg-on-signal px-7 text-base font-semibold text-[#f4f4f5] no-underline"
              >
                {t('ctaButton')}
              </Link>
            </Reveal>
          </div>
        </section>
      </NuqsAdapter>
    </PageTransition>
  )
}
