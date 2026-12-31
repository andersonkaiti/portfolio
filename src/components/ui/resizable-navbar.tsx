'use client'

import { CloseIcon, MenuIcon } from '@components/ui/icons'
import { useInstantArrival } from '@hooks/use-instant-arrival'
import { useLenis } from '@providers/lenis'
import { cn } from 'cn'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'

import React, { useEffect, useRef, useState } from 'react'

interface NavbarProps {
  children: React.ReactNode
  className?: string
}

interface NavBodyProps {
  children: React.ReactNode
  className?: string
  visible?: boolean
}

interface Spot {
  left: number
  right: number
  center: number
}

interface NavItemsProps {
  items: {
    name: string
    link: string
  }[]
  activeLink?: string | null
  className?: string
  onItemClick?: () => void
}

interface MobileNavProps {
  children: React.ReactNode
  className?: string
  visible?: boolean
}

interface MobileNavHeaderProps {
  children: React.ReactNode
  className?: string
}

interface MobileNavMenuProps {
  children: React.ReactNode
  className?: string
  isOpen: boolean
  onClose: () => void
}

export function useNavEntrance() {
  const instant = useInstantArrival()
  const reduce = useReducedMotion()

  return (index: number) => ({
    initial: instant ? false : { opacity: 0, y: reduce ? 0 : -14 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: reduce ? 0.2 : 0.9,
      ease: [0.22, 1, 0.36, 1] as [number, number, number, number],
      delay: 0.06 * index,
    },
  })
}

export function Navbar({ children, className }: NavbarProps) {
  const [visible, setVisible] = useState<boolean>(false)

  useEffect(() => {
    const sentinel = document.createElement('div')
    sentinel.setAttribute('aria-hidden', 'true')
    sentinel.setAttribute('data-nav-sentinel', '')
    sentinel.style.cssText =
      'position:absolute;top:100px;left:0;width:1px;height:1px;pointer-events:none'
    document.body.append(sentinel)

    const observer = new IntersectionObserver(([entry]) => {
      if (entry) {
        setVisible(entry.boundingClientRect.top < 0)
      }
    })
    observer.observe(sentinel)

    return () => {
      observer.disconnect()
      sentinel.remove()
    }
  }, [])

  return (
    <div className={cn('vt-nav sticky inset-x-0 top-5 z-40 w-full', className)}>
      {React.Children.map(children, (child) =>
        React.isValidElement(child)
          ? React.cloneElement(
              child as React.ReactElement<{ visible?: boolean }>,
              { visible },
            )
          : child,
      )}
    </div>
  )
}

const PILL =
  'pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 bg-white opacity-0 shadow-[0_0_0_1px_rgba(34,42,53,0.06),0_10px_36px_rgba(47,48,55,0.08)] transition-opacity duration-300 group-data-[visible=true]/nav:opacity-100 motion-reduce:transition-none dark:bg-neutral-950'

const EASE = 'ease-[cubic-bezier(0.165,0.84,0.44,1)]'

export function NavBody({ children, className, visible }: NavBodyProps) {
  return (
    <div
      data-visible={visible ? 'true' : 'false'}
      className={cn(
        'group/nav relative z-60 hidden w-full self-start transition-transform duration-500 data-[visible=true]:translate-y-5 lg:block motion-reduce:transition-none',
        EASE,
      )}
    >
      <div
        className={cn(
          'relative isolate mx-auto flex w-fit items-center gap-2 py-3.5 pr-3.5 pl-2 xl:gap-6 xl:pl-3.5',
          className,
        )}
      >
        <span
          aria-hidden="true"
          className={cn(PILL, '-z-10 w-full rounded-full')}
        />
        {children}
      </div>
    </div>
  )
}

export function NavItems({
  items,
  activeLink,
  className,
  onItemClick,
}: NavItemsProps) {
  const { handleNavClick } = useLenis()
  const listRef = useRef<HTMLDivElement>(null)
  const [spots, setSpots] = useState<Spot[]>([])
  const [hovered, setHovered] = useState<number | null>(null)

  useEffect(() => {
    const list = listRef.current

    if (!list) {
      return
    }

    const observer = new ResizeObserver(() => {
      setSpots(
        Array.from(list.querySelectorAll<HTMLElement>('a'), (link) => ({
          left: link.offsetLeft,
          right: list.offsetWidth - link.offsetLeft - link.offsetWidth,
          center: link.offsetLeft + link.offsetWidth / 2,
        })),
      )
    })
    observer.observe(list)

    return () => observer.disconnect()
  }, [])

  const hoverSpot = hovered === null ? undefined : spots[hovered]
  const activeSpot = spots[items.findIndex((item) => item.link === activeLink)]

  return (
    <div
      className={cn(
        'hidden flex-row items-center text-[13px] font-medium lg:flex xl:text-sm',
        className,
      )}
    >
      {/* biome-ignore lint/a11y/noStaticElementInteractions: decorative hover highlight only */}
      <div
        className="relative flex flex-row items-center"
        onMouseLeave={() => setHovered(null)}
        ref={listRef}
      >
        {hoverSpot && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-accent transition-[clip-path] duration-250 ease-out motion-reduce:transition-none"
            style={{
              clipPath: `inset(0 ${hoverSpot.right}px 0 ${hoverSpot.left}px round 999px)`,
            }}
          />
        )}
        {items.map((item, idx) => (
          <a
            className="navlink nav-in"
            style={{ '--i': idx } as React.CSSProperties}
            aria-current={activeLink === item.link ? 'true' : undefined}
            href={item.link}
            key={`link-${item.name}`}
            onClick={(event) => {
              if (item.link.startsWith('/')) {
                onItemClick?.()
                return
              }

              event.preventDefault()
              onItemClick?.()
              handleNavClick(item.link)
            }}
            onMouseEnter={() => setHovered(idx)}
          >
            <span
              className={cn(
                'relative transition-colors',
                activeLink === item.link && 'text-foreground',
              )}
            >
              {item.name}
            </span>
          </a>
        ))}
        {activeSpot && (
          <span
            aria-hidden="true"
            className="pointer-events-none absolute bottom-0.5 left-0 size-1 rounded-full bg-foreground transition-transform duration-350 ease-out motion-reduce:transition-none"
            data-active-dot=""
            style={{ transform: `translateX(${activeSpot.center - 2}px)` }}
          />
        )}
      </div>
    </div>
  )
}

export function MobileNav({ children, className, visible }: MobileNavProps) {
  return (
    <div
      data-visible={visible ? 'true' : 'false'}
      data-mobile-nav=""
      className={cn(
        'nav-shell group/nav relative z-50 mx-auto w-full max-w-[calc(100vw-2rem)] transition-transform duration-500 data-[visible=true]:translate-y-2 lg:hidden motion-reduce:transition-none',
        EASE,
      )}
    >
      <span aria-hidden="true" className={cn(PILL, 'w-[92%] rounded-[28px]')} />
      <div
        className={cn(
          'relative mx-auto flex min-h-13 w-full contain-layout items-center justify-between px-0 py-1.5',
          className,
        )}
      >
        {children}
      </div>
    </div>
  )
}

export function MobileNavHeader({ children, className }: MobileNavHeaderProps) {
  return (
    <div
      className={cn(
        'flex w-full flex-row items-center justify-between',
        className,
      )}
    >
      {children}
    </div>
  )
}

export function MobileNavMenu({
  children,
  className,
  isOpen,
  onClose,
}: MobileNavMenuProps) {
  const closeRef = useRef(onClose)
  closeRef.current = onClose

  useEffect(() => {
    if (!isOpen) {
      return
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        closeRef.current()
      }
    }

    const onPointerDown = (event: PointerEvent) => {
      if (!(event.target as Element | null)?.closest('[data-mobile-nav]')) {
        closeRef.current()
      }
    }

    document.addEventListener('keydown', onKeyDown)
    document.addEventListener('pointerdown', onPointerDown)

    return () => {
      document.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('pointerdown', onPointerDown)
    }
  }, [isOpen])

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className={cn(
            'absolute inset-x-0 top-[calc(100%+8px)] z-50 flex origin-top group-data-[visible=true]/nav:inset-x-[4%] flex-col items-stretch gap-1 rounded-3xl border border-border/60 bg-background p-3 shadow-[0_0_0_1px_rgba(34,42,53,0.06),0_10px_36px_rgba(47,48,55,0.08)]',
            className,
          )}
          exit={{ opacity: 0, y: -6, scale: 0.98 }}
          initial={{ opacity: 0, y: -6, scale: 0.98 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
        >
          {children}
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export function MobileNavToggle({
  isOpen,
  onClick,
}: {
  isOpen: boolean
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex size-11 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent"
      aria-label={isOpen ? 'Close menu' : 'Open menu'}
      aria-expanded={isOpen}
    >
      {isOpen ? (
        <CloseIcon className="size-5" />
      ) : (
        <MenuIcon className="size-5" />
      )}
    </button>
  )
}
