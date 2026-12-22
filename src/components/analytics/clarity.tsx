'use client'

import { env } from '@config/env'
import { useEffect } from 'react'

const EVENTS = ['pointerdown', 'keydown', 'scroll', 'touchstart'] as const

export function Clarity() {
  useEffect(() => {
    const projectId = env.NEXT_PUBLIC_CLARITY_PROJECT_ID

    if (process.env.NODE_ENV !== 'production' || !projectId) {
      return
    }

    const id = projectId

    const unsubscribe = () => {
      for (const event of EVENTS) {
        window.removeEventListener(event, load)
      }
    }

    function load() {
      unsubscribe()
      import('@microsoft/clarity').then(({ default: clarity }) => {
        clarity.init(id)
      })
    }

    for (const event of EVENTS) {
      window.addEventListener(event, load, { once: true, passive: true })
    }

    return unsubscribe
  }, [])

  return null
}
