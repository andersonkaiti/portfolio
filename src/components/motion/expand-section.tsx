'use client'

import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { type ReactNode, useRef } from 'react'

interface ExpandSectionProps {
  id?: string
  className?: string
  children: ReactNode
}

function inset(progress: number) {
  const rest = Math.max(0, 1 - progress)
  const value = (amount: number) => (amount * rest).toFixed(2)

  return `inset(${value(4)}% ${value(5)}% 0% ${value(5)}% round ${value(48)}px)`
}

export function ExpandSection({ id, className, children }: ExpandSectionProps) {
  const ref = useRef<HTMLElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'start 0.2'],
  })
  const progress = useSpring(scrollYProgress, {
    stiffness: 220,
    damping: 40,
    restDelta: 0.0005,
  })
  const clipPath = useTransform(progress, inset)

  return (
    <motion.section
      ref={ref}
      id={id}
      className={className}
      style={reduce ? undefined : { clipPath }}
    >
      {children}
    </motion.section>
  )
}
