'use client'

import { type ReactNode, useEffect, useState, ViewTransition } from 'react'
import { ScrollTopOnEnter } from './scroll-top-on-enter'

let booted = false

export function PageTransition({ children }: { children: ReactNode }) {
  const [live, setLive] = useState(booted)

  useEffect(() => {
    booted = true
    setLive(true)
  }, [])

  return (
    <ViewTransition
      enter={live ? 'fade-in' : 'none'}
      exit="fade-out"
      default="none"
    >
      <ScrollTopOnEnter />
      {children}
    </ViewTransition>
  )
}
