'use client'

import { useInstantArrival } from '@hooks/use-instant-arrival'
import { cn } from 'cn'
import { motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useState } from 'react'

interface RevealProps {
  delay?: number
  solid?: boolean
  className?: string
  children?: ReactNode
}

export function Reveal({ delay = 0, solid, className, children }: RevealProps) {
  const instant = useInstantArrival()
  const reduce = useReducedMotion()
  const [shown, setShown] = useState(false)

  const content = (
    <motion.div
      className={solid ? 'h-full' : className}
      data-shown={shown || undefined}
      initial={instant ? false : { opacity: 0, y: reduce ? 0 : 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1, margin: '0px 0px -50px 0px' }}
      transition={{
        duration: reduce ? 0.2 : 0.8,
        ease: [0.165, 0.84, 0.44, 1],
        delay: delay / 1000,
      }}
      onViewportEnter={() => setShown(true)}
    >
      {children}
    </motion.div>
  )

  return solid ? (
    <div className={cn('bg-background', className)}>{content}</div>
  ) : (
    content
  )
}
