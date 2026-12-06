'use client'

import { HL } from '@lib/hairline/kernel'
import { useEffect, useRef } from 'react'
import { mountCrates } from './crates-icon'
import { FIGURE_THEME } from './figure-theme'
import { mountLock } from './lock-icon'
import { mountDomains, mountOrgs, mountStack, mountYears } from './solids-icon'
import { mountTv } from './tv-icon'

const MOUNTS = {
  tv: mountTv,
  lock: mountLock,
  crates: mountCrates,
  orgs: mountOrgs,
  years: mountYears,
  stack: mountStack,
  domains: mountDomains,
} as const

export type IsoIconKind = keyof typeof MOUNTS

export function IsoIcon({
  kind,
  className,
}: {
  kind: IsoIconKind
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const stage = ref.current
    if (!stage) return
    HL.inject(document)
    const svg = HL.mk('svg', { viewBox: '0 0 400 320' }, stage)
    const dispose = MOUNTS[kind](stage, svg)
    return () => {
      dispose()
      svg.remove()
    }
  }, [kind])

  return (
    <div className={className}>
      <div
        ref={ref}
        aria-hidden="true"
        data-hairline={kind}
        style={FIGURE_THEME}
      />
    </div>
  )
}
