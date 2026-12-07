'use client'

import { MotionGlobalConfig } from 'motion/react'
import { usePathname } from 'next/navigation'
import type React from 'react'
import { useEffect, useRef } from 'react'

const ARRIVAL_MAX = 10000
const ARRIVAL_TAIL = 1600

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

export function ArrivalProvider({ children }: { children: React.ReactNode }) {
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

  return <>{children}</>
}
