'use client'

import { useInstantArrival } from '@hooks/use-instant-arrival'
import { useInView, useReducedMotion } from 'motion/react'
import { useLocale } from 'next-intl'
import { useRef } from 'react'

interface CountUpProps {
  value: string | number
  suffix?: string
}

const CELL = '1.1em'
const DURATION = 1.5
const STAGGER = 0.07
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'
const DIGIT_COUNT = 10

const formatters = new Map<string, Intl.NumberFormat>()

function formatNumber(locale: string, value: number) {
  let formatter = formatters.get(locale)

  if (!formatter) {
    formatter = new Intl.NumberFormat(locale)
    formatters.set(locale, formatter)
  }

  return formatter.format(value)
}

function parseValue(value: string | number, extraSuffix: string) {
  if (typeof value === 'number') {
    return { target: value, suffix: extraSuffix }
  }

  const match = /^(\d+)(.*)$/.exec(value)

  if (!match) {
    return null
  }

  return {
    target: Number.parseInt(match[1] ?? '0', 10),
    suffix: `${match[2] ?? ''}${extraSuffix}`,
  }
}

interface RollingDigitProps {
  digit: number
  active: boolean
  delay: number
  instant: boolean
}

function RollingDigit({ digit, active, delay, instant }: RollingDigitProps) {
  const strip = Array.from(
    { length: DIGIT_COUNT + digit + 1 },
    (_, index) => index % DIGIT_COUNT,
  )
  const end = DIGIT_COUNT + digit

  return (
    <span
      className="relative inline-block overflow-hidden"
      style={{ height: CELL, lineHeight: CELL }}
    >
      <span className="invisible">0</span>
      <span
        className="ak-digits"
        style={{
          transform: `translateY(calc(${active ? -end : 0} * ${CELL}))`,
          transition: instant
            ? 'none'
            : `transform ${DURATION}s ${EASE} ${delay}s`,
        }}
      >
        {strip.join('\n')}
      </span>
    </span>
  )
}

export function CountUp({ value, suffix: extraSuffix = '' }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null)
  const seen = useInView(ref, { once: true, amount: 0.6 })
  const instant = useInstantArrival()
  const inView = instant || seen
  const reduce = useReducedMotion()
  const locale = useLocale()
  const parsed = parseValue(value, extraSuffix)

  if (!parsed) {
    return <span ref={ref}>{value}</span>
  }

  const formatted = formatNumber(locale, parsed.target)
  const final = `${formatted}${parsed.suffix}`
  const active = inView || Boolean(reduce)
  const chars = Array.from(final)
  const digitTotal = chars.filter((char) => /\d/.test(char)).length
  let digitIndex = 0

  return (
    <span
      className="inline-flex items-center tabular-nums"
      ref={ref}
      style={{ lineHeight: CELL }}
    >
      <span className="sr-only">{final}</span>
      <span aria-hidden="true" className="inline-flex items-center">
        {chars.map((char, index) => {
          if (!/\d/.test(char)) {
            return (
              <span
                className="whitespace-pre"
                key={`${index}-${char}`}
                style={{ height: CELL, lineHeight: CELL }}
              >
                {char}
              </span>
            )
          }

          const delay = reduce ? 0 : (digitTotal - 1 - digitIndex++) * STAGGER

          return (
            <RollingDigit
              active={active}
              delay={delay}
              digit={Number(char)}
              instant={Boolean(reduce)}
              key={`${index}-${char}`}
            />
          )
        })}
      </span>
    </span>
  )
}
