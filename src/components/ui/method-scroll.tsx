'use client'

import { useInstantArrival } from '@hooks/use-instant-arrival'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { type ReactNode, useEffect, useRef, useState } from 'react'
import { AsciiScene } from './ascii-scene'

export type StepScene = 'baseline' | 'build' | 'prove'

interface MethodStep {
  key: string
  tag: string
  title: string
  desc: string
  scene: StepScene
}

interface MethodScrollProps {
  steps: MethodStep[]
  header: ReactNode
}

const EASE = [0.22, 1, 0.36, 1] as const

const PANEL_HEIGHT = {
  baseline: 'h-[330px]',
  build: 'h-[210px]',
  prove: 'h-[260px]',
} as const

const pad = (value: number) => String(value).padStart(2, '0')

function StepText({ step, index }: { step: MethodStep; index: number }) {
  return (
    <>
      <p
        className={cn(
          'm-0 text-[13px] tracking-[0.08em] text-primary uppercase',
          jetBrainsMono.className,
        )}
      >
        {pad(index + 1)} · {step.tag}
      </p>
      <h3 className="mt-3 text-2xl leading-[1.05] font-bold tracking-[-0.02em] md:text-[28px]">
        {step.title}
      </h3>
      <p className="mt-3 max-w-[28em] text-[17px] text-body">{step.desc}</p>
    </>
  )
}

export function MethodScroll({ steps, header }: MethodScrollProps) {
  const [active, setActive] = useState(0)
  const [wide, setWide] = useState(false)
  const reduce = useReducedMotion()
  const instant = useInstantArrival()
  const current = steps[active]
  const panels = useRef<(HTMLSpanElement | null)[]>([])

  useEffect(() => {
    const query = window.matchMedia('(min-width: 1024px)')
    const sync = () => setWide(query.matches)
    sync()
    query.addEventListener('change', sync)

    return () => query.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActive(Number((entry.target as HTMLElement).dataset.index))
          }
        }
      },
      { rootMargin: '-40% 0px -40% 0px' },
    )

    for (const panel of panels.current) {
      if (panel) {
        observer.observe(panel)
      }
    }

    return () => observer.disconnect()
  }, [])

  const swap = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 } }
    : {
        initial: { opacity: 0, y: 18, filter: 'blur(6px)' },
        animate: { opacity: 1, y: 0, filter: 'blur(0px)' },
        exit: { opacity: 0, y: -18, filter: 'blur(6px)' },
      }

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)] lg:gap-x-12">
      <div className="py-8 md:py-10 lg:py-0">
        <div className="lg:sticky lg:top-0 lg:flex lg:h-svh lg:flex-col lg:justify-center lg:gap-12">
          <div className="flex flex-col gap-5">
            <div
              aria-hidden="true"
              className={cn(
                'hidden items-center gap-2 text-[13px] leading-[1.3em] tabular-nums lg:flex',
                jetBrainsMono.className,
              )}
            >
              <span className="relative inline-block h-[1.3em] w-[2ch] overflow-hidden text-primary">
                <AnimatePresence initial={false} mode="popLayout">
                  <motion.span
                    key={active}
                    className="absolute inset-0 leading-[1.3em]"
                    initial={reduce ? { opacity: 0 } : { y: '100%' }}
                    animate={reduce ? { opacity: 1 } : { y: 0 }}
                    exit={reduce ? { opacity: 0 } : { y: '-100%' }}
                    transition={{ duration: 0.4, ease: EASE }}
                  >
                    {pad(active + 1)}
                  </motion.span>
                </AnimatePresence>
              </span>
              <span className="text-muted-foreground">
                / {pad(steps.length)}
              </span>
            </div>
            <div>{header}</div>
          </div>

          <div className="hidden lg:block">
            <div className="grid">
              {steps.map((step, index) => (
                <div
                  key={step.key}
                  aria-hidden="true"
                  className="invisible col-start-1 row-start-1"
                >
                  <StepText step={step} index={index} />
                </div>
              ))}
              <AnimatePresence initial={false} mode="wait">
                <motion.div
                  key={active}
                  className="col-start-1 row-start-1"
                  {...swap}
                  transition={{ duration: 0.4, ease: EASE }}
                >
                  {current && <StepText step={current} index={active} />}
                </motion.div>
              </AnimatePresence>
            </div>

            <div aria-hidden="true" className="mt-8 flex gap-2">
              {steps.map((step, index) => (
                <span
                  key={step.key}
                  className="relative block h-[3px] w-12 overflow-hidden rounded-full bg-border"
                >
                  <motion.span
                    className="absolute inset-0 origin-left rounded-full bg-primary"
                    initial={false}
                    animate={{ scaleX: index <= active ? 1 : 0 }}
                    transition={{ duration: 0.6, ease: EASE }}
                  />
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      <ol className="m-0 flex list-none flex-col gap-14 p-0 pt-6 pb-8 lg:gap-0 lg:py-0">
        {steps.map((step, index) => (
          <motion.li
            key={step.key}
            initial={
              instant ? false : reduce ? { opacity: 0 } : { opacity: 0, y: 28 }
            }
            whileInView={reduce ? { opacity: 1 } : { opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <div className="mb-4 lg:hidden">
              <StepText step={step} index={index} />
            </div>

            <motion.div
              className={cn('relative lg:h-svh', PANEL_HEIGHT[step.scene])}
              animate={{
                opacity: !wide || active === index ? 1 : 0.55,
                scale: reduce || !wide || active === index ? 1 : 0.985,
              }}
              transition={{ duration: 0.6, ease: EASE }}
            >
              <span
                aria-hidden="true"
                ref={(node) => {
                  panels.current[index] = node
                }}
                data-index={index}
                className="pointer-events-none absolute inset-x-0 top-1/2 h-px"
              />
              <AsciiScene
                kind={step.scene}
                className="absolute inset-0 size-full"
              />
            </motion.div>
          </motion.li>
        ))}
      </ol>
    </div>
  )
}
