'use client'

import { useInstantArrival } from '@hooks/use-instant-arrival'
import { useLenis } from '@providers/lenis'
import { IconMenu2, IconX } from '@tabler/icons-react'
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
    <div
      className={cn('ak-vt-nav sticky inset-x-0 top-5 z-40 w-full', className)}
    >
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
      <span
        aria-hidden="true"
        className={cn(PILL, 'w-[90%] max-w-7xl rounded-full')}
      />
      <div
        className={cn(
          'relative mx-auto flex min-h-17 w-full max-w-7xl contain-layout flex-row items-center justify-between p-4 transition-[width] duration-500 group-data-[visible=true]/nav:w-[90%] motion-reduce:transition-none',
          EASE,
          className,
        )}
      >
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

  const [hovered, setHovered] = useState<number | null>(null)

  return (
    <motion.div
      className={cn(
        'hidden flex-1 flex-row items-center justify-center text-sm font-medium lg:flex',
        className,
      )}
      onMouseLeave={() => setHovered(null)}
    >
      {items.map((item, idx) => (
        <a
          className="ak-navlink ak-nav-in"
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
          onMouseEnter={() => {
            setHovered(idx)
          }}
        >
          {hovered === idx && (
            <motion.div
              className="absolute inset-0 h-full w-full rounded-full bg-accent"
              layoutId="hovered"
            />
          )}
          {activeLink === item.link && (
            <motion.span
              aria-hidden="true"
              className="absolute bottom-0.5 left-1/2 z-20 size-1 -translate-x-1/2 rounded-full bg-foreground"
              layoutId="active-dot"
              transition={{ type: 'spring', stiffness: 380, damping: 34 }}
            />
          )}
          <span
            className={cn(
              'relative z-20 transition-colors',
              activeLink === item.link && 'text-foreground',
            )}
          >
            {item.name}
          </span>
        </a>
      ))}
    </motion.div>
  )
}

export function MobileNav({ children, className, visible }: MobileNavProps) {
  return (
    <div
      data-visible={visible ? 'true' : 'false'}
      data-mobile-nav=""
      className={cn(
        'group/nav relative z-50 mx-auto w-full max-w-[calc(100vw-2rem)] transition-transform duration-500 data-[visible=true]:translate-y-2 lg:hidden motion-reduce:transition-none',
        EASE,
      )}
    >
      <span aria-hidden="true" className={cn(PILL, 'w-[92%] rounded-[28px]')} />
      <div
        className={cn(
          'relative mx-auto flex min-h-13 w-full contain-layout items-center justify-between px-0 py-1.5 transition-[width,padding] duration-500 group-data-[visible=true]/nav:w-[92%] group-data-[visible=true]/nav:pr-1.5 group-data-[visible=true]/nav:pl-4 motion-reduce:transition-none',
          EASE,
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
            'absolute inset-x-0 top-[calc(100%+8px)] z-50 flex w-full origin-top flex-col items-stretch gap-1 rounded-3xl border border-border/60 bg-background p-3 shadow-[0_0_0_1px_rgba(34,42,53,0.06),0_10px_36px_rgba(47,48,55,0.08)]',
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
      {isOpen ? <IconX className="size-5" /> : <IconMenu2 className="size-5" />}
    </button>
  )
}

export function NavbarButton({
  href,
  as: Tag = 'a',
  children,
  className,
  variant = 'primary',
  ...props
}: {
  href?: string
  as?: React.ElementType
  children: React.ReactNode
  className?: string
  variant?: 'primary' | 'secondary' | 'dark'
} & (
  | React.ComponentPropsWithoutRef<'a'>
  | React.ComponentPropsWithoutRef<'button'>
)) {
  const baseStyles =
    'px-4 py-2 rounded-md bg-white button bg-white text-black text-sm font-bold relative cursor-pointer hover:-translate-y-0.5 transition duration-200 inline-block text-center'

  const variantStyles = {
    primary:
      'shadow-[0_0_24px_rgba(34,_42,_53,_0.06),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(34,_42,_53,_0.04),_0_0_4px_rgba(34,_42,_53,_0.08),_0_16px_68px_rgba(47,_48,_55,_0.05),_0_1px_0_rgba(255,_255,_255,_0.1)_inset]',
    secondary: 'bg-transparent shadow-none dark:text-white',
    dark: 'bg-black text-white shadow-[0_0_24px_rgba(34,_42,_53,_0.06),_0_1px_1px_rgba(0,_0,_0,_0.05),_0_0_0_1px_rgba(34,_42,_53,_0.04),_0_0_4px_rgba(34,_42,_53,_0.08),_0_16px_68px_rgba(47,_48,_55,_0.05),_0_1px_0_rgba(255,_255,_255,_0.1)_inset]',
  }

  return (
    <Tag
      className={cn(baseStyles, variantStyles[variant], className)}
      href={href || undefined}
      {...props}
    >
      {children}
    </Tag>
  )
}
