'use client'

import { MotionGlobalConfig } from 'motion/react'
import { usePathname } from 'next/navigation'
import type React from 'react'
import { useEffect, useRef } from 'react'

const ARRIVAL_MAX = 10000
const ARRIVAL_TAIL = 1600

const revealed = new Map<string, Set<number>>()

function visibleTargets() {
  return [...document.querySelectorAll<HTMLElement>('[data-aos]')].filter(
    (el) => el.checkVisibility(),
  )
}

const positions = new WeakMap<Element, number>()

function remember(el: Element) {
  const index = positions.get(el)

  if (index === undefined) {
    return
  }

  const path = window.location.pathname
  const seen = revealed.get(path) ?? new Set<number>()
  seen.add(index)
  revealed.set(path, seen)
}

function wasRevealed(index: number) {
  return revealed.get(window.location.pathname)?.has(index) ?? false
}

function isHomeLink(event: MouseEvent) {
  if (
    event.defaultPrevented ||
    event.button !== 0 ||
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey
  ) {
    return false
  }

  const anchor = (event.target as Element | null)?.closest?.('a')

  if (!anchor || (anchor.target && anchor.target !== '_self')) {
    return false
  }

  const url = new URL(anchor.href, window.location.href)

  return (
    url.origin === window.location.origin &&
    url.pathname === '/' &&
    window.location.pathname !== '/'
  )
}

export function AosProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const timer = useRef(0)

  useEffect(() => {
    const root = document.documentElement

    const stop = () => {
      window.clearTimeout(timer.current)
      root.removeAttribute('data-instant')
      MotionGlobalConfig.skipAnimations = false
    }

    const start = () => {
      window.clearTimeout(timer.current)
      root.setAttribute('data-instant', '')
      MotionGlobalConfig.skipAnimations = true
      timer.current = window.setTimeout(stop, ARRIVAL_MAX)
    }

    const onClick = (event: MouseEvent) => {
      if (isHomeLink(event)) {
        start()
      }
    }

    const onPop = () => {
      if (window.location.pathname === '/') {
        start()
      }
    }

    document.addEventListener('click', onClick, true)
    window.addEventListener('popstate', onPop)

    return () => {
      document.removeEventListener('click', onClick, true)
      window.removeEventListener('popstate', onPop)
      stop()
    }
  }, [])

  useEffect(() => {
    const root = document.documentElement

    if (!root.hasAttribute('data-instant')) {
      return
    }

    window.clearTimeout(timer.current)

    if (pathname === '/') {
      timer.current = window.setTimeout(() => {
        root.removeAttribute('data-instant')
        MotionGlobalConfig.skipAnimations = false
      }, ARRIVAL_TAIL)
    } else {
      root.removeAttribute('data-instant')
      MotionGlobalConfig.skipAnimations = false
    }
  }, [pathname])

  useEffect(() => {
    const reveal = (el: Element) => {
      el.classList.add('aos-animate')
      remember(el)
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            reveal(entry.target)
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    )

    const observedSet = new WeakSet()
    let settled = false

    const showNow = (el: HTMLElement) => {
      el.style.transition = 'none'
      reveal(el)
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.removeProperty('transition')
        })
      })
    }

    const observeElements = () => {
      const targets = visibleTargets()

      targets.forEach((el, index) => {
        if (observedSet.has(el)) {
          return
        }

        observedSet.add(el)
        positions.set(el, index)

        if (document.documentElement.hasAttribute('data-instant')) {
          showNow(el)
          return
        }

        if (wasRevealed(index)) {
          showNow(el)
          return
        }

        if (el.getBoundingClientRect().top < window.innerHeight) {
          if (settled) {
            showNow(el)
          } else {
            reveal(el)
          }
          return
        }

        observer.observe(el)
      })
    }

    observeElements()
    const settle = window.setTimeout(() => {
      settled = true
    }, 1500)

    const mutationObserver = new MutationObserver(() => {
      observeElements()
    })

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      window.clearTimeout(settle)
      observer.disconnect()
      mutationObserver.disconnect()
    }
  }, [])

  return <>{children}</>
}
