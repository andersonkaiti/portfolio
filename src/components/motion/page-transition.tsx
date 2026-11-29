'use client'

import { jetBrainsMono } from '@lib/fonts'
import { gsap, MOTION_OK, useGSAP } from '@lib/gsap'
import { cn } from 'cn'
import { usePathname, useRouter } from 'next/navigation'
import { useLayoutEffect, useRef } from 'react'

const COVER = 0.3
const REVEAL = 0.35
const EASE = 'power2.inOut'
const FALLBACK_MS = 8000
const FILE = /\.[a-z0-9]+$/i

type Phase = 'idle' | 'covering' | 'covered'

function destinationOf(event: MouseEvent): URL | null {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return null
  }

  const anchor = (event.target as Element | null)?.closest?.('a[href]')

  if (
    !(anchor instanceof HTMLAnchorElement) ||
    (anchor.target && anchor.target !== '_self') ||
    anchor.hasAttribute('download')
  ) {
    return null
  }

  const url = new URL(anchor.href, window.location.href)

  if (
    url.origin !== window.location.origin ||
    url.pathname === window.location.pathname ||
    FILE.test(url.pathname)
  ) {
    return null
  }

  return url
}

export function PageTransition() {
  const pathname = usePathname()
  const router = useRouter()
  const curtain = useRef<HTMLDivElement>(null)
  const label = useRef<HTMLSpanElement>(null)
  const phase = useRef<Phase>('idle')
  const shownPath = useRef(pathname)

  useGSAP((_, contextSafe) => {
    if (!contextSafe) {
      return
    }

    const root = document.documentElement
    let fallback = 0

    const reveal = contextSafe(() => {
      window.clearTimeout(fallback)

      gsap
        .timeline({
          onComplete: () => {
            phase.current = 'idle'
            gsap.set(curtain.current, {
              visibility: 'hidden',
              pointerEvents: 'none',
            })
            root.style.removeProperty('scroll-behavior')
          },
        })
        .to(label.current, {
          yPercent: -120,
          autoAlpha: 0,
          duration: 0.2,
          ease: 'power2.in',
        })
        .to(
          curtain.current,
          { yPercent: -100, duration: REVEAL, ease: EASE },
          0.05,
        )
    })

    const cover = contextSafe((url: URL) => {
      phase.current = 'covering'

      if (label.current) {
        label.current.textContent = `→ ${url.pathname}`
      }

      gsap
        .timeline()
        .set(curtain.current, {
          yPercent: 100,
          visibility: 'visible',
          pointerEvents: 'auto',
        })
        .to(curtain.current, {
          yPercent: 0,
          duration: COVER,
          ease: EASE,
        })
        .fromTo(
          label.current,
          { yPercent: 120, autoAlpha: 0 },
          { yPercent: 0, autoAlpha: 1, duration: 0.25, ease: 'power2.out' },
          COVER - 0.15,
        )
        .call(
          () => {
            if (phase.current !== 'covering') {
              return
            }

            phase.current = 'covered'
            root.style.scrollBehavior = 'auto'
            window.scrollTo(0, 0)
            router.push(`${url.pathname}${url.search}${url.hash}`)
            fallback = window.setTimeout(() => {
              if (phase.current === 'covered') {
                reveal()
              }
            }, FALLBACK_MS)
          },
          [],
          COVER,
        )
    })

    const onClick = (event: MouseEvent) => {
      if (!window.matchMedia(MOTION_OK).matches) {
        return
      }

      const url = destinationOf(event)

      if (!url) {
        return
      }

      event.preventDefault()

      if (phase.current === 'idle') {
        cover(url)
      }
    }

    const onRouteShown = (event: Event) => {
      const next = (event as CustomEvent<string>).detail

      if (next === shownPath.current) {
        return
      }

      shownPath.current = next

      if (!window.matchMedia(MOTION_OK).matches) {
        return
      }

      if (phase.current === 'idle') {
        if (label.current) {
          label.current.textContent = `→ ${next}`
        }
        gsap.set(curtain.current, {
          yPercent: 0,
          visibility: 'visible',
          pointerEvents: 'auto',
        })
        gsap.set(label.current, { yPercent: 0, autoAlpha: 1 })
      }

      if (phase.current !== 'covering') {
        reveal()
      }
    }

    document.addEventListener('click', onClick, true)
    window.addEventListener('ak:route-shown', onRouteShown)

    return () => {
      window.clearTimeout(fallback)
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('ak:route-shown', onRouteShown)
    }
  })

  useLayoutEffect(() => {
    window.dispatchEvent(
      new CustomEvent('ak:route-shown', { detail: pathname }),
    )
  }, [pathname])

  return (
    <div
      ref={curtain}
      aria-hidden="true"
      data-page-curtain=""
      className="pointer-events-none invisible fixed inset-0 z-200 flex items-end overflow-hidden bg-signal p-8 text-on-signal md:p-14"
    >
      <span
        ref={label}
        className={cn(
          'block text-[clamp(32px,6vw,88px)] leading-none font-bold tracking-[-0.04em]',
          jetBrainsMono.className,
        )}
      />
    </div>
  )
}
