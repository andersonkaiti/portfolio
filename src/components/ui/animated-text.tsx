'use client'

import { useInstantArrival } from '@hooks/use-instant-arrival'
import { motion, useInView, useReducedMotion } from 'motion/react'
import { Fragment, useRef } from 'react'

interface AnimatedTextProps {
  as?: 'h1' | 'h2' | 'h3' | 'p'
  children: string
  className?: string
  delay?: number
}

const STAGGER = 0.06

export function AnimatedText({
  as: Tag = 'p',
  children,
  className,
  delay = 0,
}: AnimatedTextProps) {
  const ref = useRef<HTMLElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const instant = useInstantArrival()
  const inView = instant || seen
  const reduceMotion = useReducedMotion()
  const words = children.split(' ')

  if (reduceMotion) {
    return <Tag className={className}>{children}</Tag>
  }

  return (
    <Tag ref={ref as React.RefObject<never>} className={className}>
      <span className="sr-only">{children}</span>
      {words.map((word, index) => (
        // biome-ignore lint/suspicious/noArrayIndexKey: words may repeat
        <Fragment key={`${word}-${index}`}>
          <span aria-hidden="true" className="ak-word">
            <motion.span
              className="inline-block"
              initial={{ y: '115%', rotate: 4 }}
              animate={inView ? { y: 0, rotate: 0 } : undefined}
              transition={{
                duration: 0.8,
                ease: [0.2, 0.7, 0.2, 1],
                delay: delay + index * STAGGER,
              }}
            >
              {word}
            </motion.span>
          </span>
          {index < words.length - 1 ? ' ' : null}
        </Fragment>
      ))}
    </Tag>
  )
}
