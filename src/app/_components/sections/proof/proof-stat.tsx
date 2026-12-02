'use client'

import { CountUp } from '@components/ui/count-up'
import { useInstantArrival } from '@hooks/use-instant-arrival'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { MotionConfig, motion, useInView } from 'motion/react'
import { useRef, useState } from 'react'

interface ProofStatProps {
  value: string
  label: string
  note: string
  index: number
}

const EASE = [0.22, 1, 0.36, 1] as const

export function ProofStat({ value, label, note, index }: ProofStatProps) {
  const ref = useRef<HTMLDivElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.35 })
  const instant = useInstantArrival()
  const inView = instant || seen
  const base = index * 0.08
  const [hover, setHover] = useState(false)
  const [settled, setSettled] = useState(false)

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={ref}
        onPointerEnter={() => setHover(true)}
        onPointerLeave={() => setHover(false)}
        className="relative flex flex-col gap-3 pt-6"
      >
        <motion.span
          aria-hidden="true"
          className="absolute top-0 left-0 h-px w-full origin-left bg-dash/25"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: inView ? 1 : 0 }}
          transition={{ duration: 0.8, delay: base, ease: EASE }}
        />
        <motion.span
          aria-hidden="true"
          className="absolute -top-px left-0 h-0.5 w-full origin-left bg-primary"
          initial={{ scaleX: 0 }}
          animate={{ scaleX: !inView ? 0 : hover ? 1 : 1 / 3 }}
          onAnimationComplete={() => inView && setSettled(true)}
          transition={
            settled
              ? { duration: 0.6, ease: EASE }
              : { duration: 0.9, delay: base + 0.1, ease: EASE }
          }
        />

        <strong className="font-display text-[clamp(48px,5vw,72px)] leading-[0.9] font-bold tracking-[-0.05em] text-primary tabular-nums">
          <CountUp value={value} />
        </strong>
        <motion.div
          className="text-[17px] leading-tight font-semibold"
          initial={{ opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.5, delay: base + 0.25, ease: EASE }}
        >
          {label}
        </motion.div>
        <motion.div
          className={cn(
            '-mt-1.5 text-[13px] leading-normal text-muted-foreground',
            jetBrainsMono.className,
          )}
          initial={{ opacity: 0, y: 10 }}
          animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 10 }}
          transition={{ duration: 0.5, delay: base + 0.35, ease: EASE }}
        >
          {note}
        </motion.div>
      </div>
    </MotionConfig>
  )
}
