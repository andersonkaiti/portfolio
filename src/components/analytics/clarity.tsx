'use client'

import { env } from '@config/env'
import { useEffect } from 'react'

const DELAY = 3000

export function Clarity() {
  useEffect(() => {
    const projectId = env.NEXT_PUBLIC_CLARITY_PROJECT_ID

    if (process.env.NODE_ENV !== 'production' || !projectId) {
      return
    }

    let idle = 0
    const load = () => {
      import('@microsoft/clarity').then(({ default: clarity }) => {
        clarity.init(projectId)
      })
    }
    const timer = window.setTimeout(() => {
      if ('requestIdleCallback' in window) {
        idle = window.requestIdleCallback(load, { timeout: 2000 })
      } else {
        load()
      }
    }, DELAY)

    return () => {
      window.clearTimeout(timer)
      if (idle) {
        window.cancelIdleCallback(idle)
      }
    }
  }, [])

  return null
}
