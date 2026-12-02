'use client'

import {
  MobileNav,
  MobileNavHeader,
  MobileNavMenu,
  MobileNavToggle,
  NavBody,
  Navbar,
  NavItems,
} from '@components/ui/resizable-navbar'
import { useLenis } from '@providers/lenis'
import { cn } from 'cn'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useTranslations } from 'next-intl'
import { useEffect, useState } from 'react'
import { DarkModeButton } from './dark-mode-button'
import { LanguageToggle } from './language-toggle'

export interface NavItem {
  name: string
  link: string
}

const FOLD =
  'inline-grid grid-cols-[1fr] transition-[grid-template-columns,opacity,filter] duration-700 ease-[cubic-bezier(0.65,0,0.35,1)] group-data-[visible=true]/nav:grid-cols-[0fr] group-data-[visible=true]/nav:opacity-0 group-data-[visible=true]/nav:blur-sm motion-reduce:transition-none'

function Logo() {
  return (
    <Link
      href="/"
      prefetch
      aria-label="Anderson Kaiti"
      className="inline-flex items-baseline font-display text-2xl leading-none font-normal tracking-[-0.035em] whitespace-nowrap text-foreground no-underline"
    >
      <span aria-hidden="true" className="inline-flex items-baseline">
        <span>A</span>
        <span className={cn(FOLD, 'delay-75')}>
          <span className="overflow-hidden whitespace-pre">nderson </span>
        </span>
        <span>K</span>
        <span className={FOLD}>
          <span className="overflow-hidden whitespace-pre">aiti</span>
        </span>
      </span>
    </Link>
  )
}

interface CtaButtonProps {
  label: string
  link: string
  onNavigate: (link: string) => void
}

function CtaButton({ label, link, onNavigate }: CtaButtonProps) {
  return (
    <a
      href={link}
      onClick={(event) => {
        if (link.startsWith('/')) {
          return
        }

        event.preventDefault()
        onNavigate(link)
      }}
      className="ml-1 inline-flex min-h-10 items-center rounded-full bg-foreground px-5 text-base font-semibold whitespace-nowrap text-background no-underline transition-opacity hover:opacity-85"
    >
      {label}
    </a>
  )
}

const ACTIVE_LINE = 0.35

function useActiveLink(links: string[], enabled: boolean) {
  const [active, setActive] = useState<string | null>(null)
  const key = links.join('|')

  useEffect(() => {
    if (!enabled) {
      setActive(null)
      return
    }

    const hashes = key.split('|')
    let frame = 0

    const update = () => {
      frame = 0
      const line = window.innerHeight * ACTIVE_LINE
      const atBottom =
        window.innerHeight + window.scrollY >=
        document.documentElement.scrollHeight - 2
      let current: string | null = null

      for (const hash of hashes) {
        const element = document.getElementById(hash.slice(1))

        if (element && element.getBoundingClientRect().top <= line) {
          current = hash
        }
      }

      setActive(atBottom ? (hashes.at(-1) ?? current) : current)
    }

    const schedule = () => {
      if (!frame) {
        frame = requestAnimationFrame(update)
      }
    }

    update()
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule)

    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
    }
  }, [key, enabled])

  return active
}

export function NavigationBar() {
  const { handleNavClick } = useLenis()
  const t = useTranslations('nav')
  const pathname = usePathname()
  const isSubPage = pathname !== '/'

  const navItems: NavItem[] = [
    {
      name: t('solutions'),
      link: isSubPage ? '/#solutions' : '#solutions',
    },
    {
      name: t('experiences'),
      link: isSubPage ? '/#experiences' : '#experiences',
    },
    { name: t('projects'), link: isSubPage ? '/#projects' : '#projects' },
    { name: t('faq'), link: isSubPage ? '/#faq' : '#faq' },
    { name: t('contact'), link: isSubPage ? '/#contact' : '#contact' },
  ]

  const contactLink = isSubPage ? '/#contact' : '#contact'
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)
  const activeLink = useActiveLink(
    navItems.map((item) => item.link),
    !isSubPage,
  )

  return (
    <Navbar>
      {/* Desktop Navigation */}
      <NavBody>
        <Logo />
        <NavItems items={navItems} activeLink={activeLink} />
        <div className="flex items-center gap-1">
          <LanguageToggle />
          <DarkModeButton />
          <CtaButton
            label={t('cta')}
            link={contactLink}
            onNavigate={handleNavClick}
          />
        </div>
      </NavBody>

      {/* Mobile Navigation */}
      <MobileNav>
        <MobileNavHeader>
          <Logo />
          <div className="flex items-center gap-1">
            <LanguageToggle />
            <DarkModeButton />
            <MobileNavToggle
              isOpen={isMobileMenuOpen}
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            />
          </div>
        </MobileNavHeader>

        <MobileNavMenu
          isOpen={isMobileMenuOpen}
          onClose={() => setIsMobileMenuOpen(false)}
        >
          {navItems.map((item: NavItem, index: number) => (
            <a
              className="relative flex min-h-11 items-center rounded-2xl px-3 text-[17px] text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
              aria-current={activeLink === item.link ? 'true' : undefined}
              data-aos="fade-down"
              data-aos-delay={60 * index}
              style={{ transitionDelay: `${60 * index}ms` }}
              suppressHydrationWarning
              href={item.link}
              key={`mobile-link-${item.name}`}
              onClick={(event) => {
                if (item.link.startsWith('/')) {
                  setIsMobileMenuOpen(false)
                  return
                }

                event.preventDefault()
                setIsMobileMenuOpen(false)
                handleNavClick(item.link)
              }}
            >
              {activeLink === item.link && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-2xl bg-accent"
                />
              )}
              <span
                className={cn(
                  'relative block',
                  activeLink === item.link && 'text-foreground',
                )}
              >
                {item.name}
              </span>
            </a>
          ))}
        </MobileNavMenu>
      </MobileNav>
    </Navbar>
  )
}
