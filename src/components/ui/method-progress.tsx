'use client'

import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import {
  type MotionValue,
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react'
import { useRef, useState } from 'react'

interface MethodStep {
  key: string
  tag: string
  title: string
  desc: string
}

interface MethodProgressProps {
  steps: MethodStep[]
  className?: string
}

function Segment({
  progress,
  index,
  count,
}: {
  progress: MotionValue<number>
  index: number
  count: number
}) {
  const scaleX = useTransform(
    progress,
    [index / count, (index + 1) / count],
    [0, 1],
    { clamp: true },
  )

  return (
    <span
      aria-hidden="true"
      className="relative block h-[3px] overflow-hidden rounded-full bg-border"
    >
      <motion.span
        className="absolute inset-0 origin-left rounded-full bg-primary"
        style={{ scaleX }}
      />
    </span>
  )
}

export function MethodProgress({ steps, className }: MethodProgressProps) {
  const ref = useRef<HTMLOListElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 85%', 'end 55%'],
  })
  const [reached, setReached] = useState(reduce ? steps.length : 0)

  useMotionValueEvent(scrollYProgress, 'change', (value) => {
    if (reduce) {
      return
    }
    setReached(
      value <= 0
        ? 0
        : Math.min(steps.length, Math.floor(value * steps.length) + 1),
    )
  })

  const progress = reduce ? undefined : scrollYProgress

  return (
    <ol
      ref={ref}
      className={cn(
        'grid list-none grid-cols-1 gap-y-12 p-0 md:grid-cols-3 md:gap-x-10',
        className,
      )}
    >
      {steps.map((step, index) => {
        const lit = index < reached

        return (
          <li key={step.key} data-lit={lit || undefined}>
            {progress ? (
              <Segment progress={progress} index={index} count={steps.length} />
            ) : (
              <span
                aria-hidden="true"
                className="block h-[3px] rounded-full bg-primary"
              />
            )}

            <p
              className={cn(
                'mt-7 text-[15px] uppercase tracking-[0.06em] transition-colors duration-500',
                lit ? 'text-primary' : 'text-muted-foreground',
                jetBrainsMono.className,
              )}
            >
              {step.tag}
            </p>
            <h3
              className={cn(
                'mt-3 text-2xl leading-[1.05] font-bold tracking-[-0.02em] transition-colors duration-500 md:text-[28px]',
                lit ? 'text-foreground' : 'text-muted-foreground',
              )}
            >
              {step.title}
            </h3>
            <p
              className={cn(
                'mt-3 max-w-[28em] text-[17px] transition-colors duration-500',
                lit ? 'text-body' : 'text-muted-foreground',
              )}
            >
              {step.desc}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
