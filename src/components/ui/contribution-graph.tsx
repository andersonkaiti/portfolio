'use client'

import { cn } from 'cn'
import { motion, useReducedMotion } from 'motion/react'
import { useLocale, useTranslations } from 'next-intl'
import type React from 'react'
import { useMemo, useState, useSyncExternalStore } from 'react'
import { createPortal } from 'react-dom'

export interface ContributionData {
  date: string
  count: number
  level: number
}

export interface ContributionGraphProps
  extends React.HTMLAttributes<HTMLDivElement> {
  data?: ContributionData[]
  caption?: React.ReactNode
  showTooltips?: boolean
}

const DAYS_IN_WEEK = 7
const DAY_MS = 86_400_000
const MOBILE_WEEKS = 26
const MIN_WEEKS_BEFORE_FIRST_MONTH = 2
const DIM_MAX_LEVEL = 1
const WAVE_COLUMN_STEP = 0.07
const WAVE_ROW_STEP = 0.04
const TOOLTIP_OFFSET_X = 10
const TOOLTIP_OFFSET_Y = 40
const TOOLTIP_MAX_WIDTH = 224
const TOOLTIP_SCREEN_MARGIN = 8

const CONTRIBUTION_COLORS = [
  'bg-[color-mix(in_oklab,var(--color-primary)_10%,var(--color-background))]',
  'bg-[color-mix(in_oklab,var(--color-primary)_20%,var(--color-background))]',
  'bg-[color-mix(in_oklab,var(--color-primary)_40%,var(--color-background))]',
  'bg-[color-mix(in_oklab,var(--color-primary)_60%,var(--color-background))]',
  'bg-primary',
]

const LEVEL_0 = 0
const subscribeNoop = () => () => {}
const getClientSnapshot = () => true
const getServerSnapshot = () => false

const toUtc = (dateString: string) => {
  const [year, month, day] = dateString.split('-').map(Number)
  return Date.UTC(year ?? 0, (month ?? 1) - 1, day ?? 1)
}

const toKey = (time: number) => new Date(time).toISOString().slice(0, 10)

interface Layout {
  days: ContributionData[]
  weeks: number
  months: { month: number; startWeek: number }[]
}

const buildLayout = (data: ContributionData[]): Layout => {
  if (data.length === 0) {
    return { days: [], weeks: 0, months: [] }
  }

  const byDate = new Map(data.map((day) => [day.date, day]))
  const times = data.map((day) => toUtc(day.date))
  const first = Math.min(...times)
  const last = Math.max(...times)
  const firstSunday = first - new Date(first).getUTCDay() * DAY_MS
  const weeks = Math.floor((last - firstSunday) / DAY_MS / DAYS_IN_WEEK) + 1

  const days: ContributionData[] = []

  for (let index = 0; index < weeks * DAYS_IN_WEEK; index++) {
    const time = firstSunday + index * DAY_MS
    const found =
      time < first || time > last ? undefined : byDate.get(toKey(time))

    days.push(found ?? { date: '', count: LEVEL_0, level: LEVEL_0 })
  }

  const months: Layout['months'] = []
  let previous = -1

  for (let week = 0; week < weeks; week++) {
    const sunday = new Date(firstSunday + week * DAYS_IN_WEEK * DAY_MS)
    const month = sunday.getUTCMonth()

    if (month !== previous) {
      months.push({ month, startWeek: week })
      previous = month
    }
  }

  const trimmed = months.filter((entry, index) => {
    const next = months[index + 1]
    return (
      !next || next.startWeek - entry.startWeek >= MIN_WEEKS_BEFORE_FIRST_MONTH
    )
  })

  return { days, weeks, months: trimmed }
}

const CELL_BASE =
  'aspect-square cursor-pointer rounded-[2px] hover:outline-2 hover:outline-foreground/40 sm:rounded-[3px]'
const cellClasses = new Map<string, string>()

function cellClass(level: number, hidden: boolean) {
  const key = `${level}|${hidden}`
  const cached = cellClasses.get(key)

  if (cached) {
    return cached
  }

  const value = cn(
    CELL_BASE,
    hidden && 'max-sm:hidden',
    CONTRIBUTION_COLORS[level],
    level <= DIM_MAX_LEVEL && 'ak-cell',
  )
  cellClasses.set(key, value)
  return value
}

const EMPTY_CELL = 'aspect-square'
const EMPTY_CELL_HIDDEN = 'aspect-square max-sm:hidden'

export function ContributionGraph({
  data = [],
  className,
  caption,
  showTooltips = true,
  ...divProps
}: ContributionGraphProps) {
  const t = useTranslations('graph')
  const locale = useLocale()
  const [hoveredDay, setHoveredDay] = useState<ContributionData | null>(null)
  const [tooltipPosition, setTooltipPosition] = useState({ x: 0, y: 0 })
  const shouldReduceMotion = useReducedMotion()
  const isClient = useSyncExternalStore(
    subscribeNoop,
    getClientSnapshot,
    getServerSnapshot,
  )

  const {
    days: yearData,
    weeks,
    months: monthHeaders,
  } = useMemo(() => buildLayout(data), [data])
  const hiddenWeeks = Math.max(0, weeks - MOBILE_WEEKS)
  const lastDay = [...yearData].reverse().find((day) => day.date)
  const displayYear = lastDay ? lastDay.date.slice(0, 4) : ''

  const monthFormatter = useMemo(
    () => new Intl.DateTimeFormat(locale, { month: 'short', timeZone: 'UTC' }),
    [locale],
  )

  const handleDayHover = (day: ContributionData, event: React.MouseEvent) => {
    if (showTooltips && day.date) {
      setHoveredDay(day)
      setTooltipPosition({ x: event.clientX, y: event.clientY })
    }
  }

  const handleDayLeave = () => {
    setHoveredDay(null)
  }

  const dateFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }),
    [locale],
  )

  const formatDate = (dateString: string) => {
    if (!dateString) {
      return ''
    }
    const [yearStr, monthStr, dayStr] = dateString.split('-')
    const date = new Date(Number(yearStr), Number(monthStr) - 1, Number(dayStr))
    return dateFormatter.format(date)
  }

  const getContributionText = (count: number) => t('contributions', { count })

  const cellLabels = useMemo(() => {
    const counts = new Map<number, string>()

    return yearData.map((day) => {
      if (!day.date) {
        return ''
      }

      let text = counts.get(day.count)

      if (text === undefined) {
        text = t('contributions', { count: day.count })
        counts.set(day.count, text)
      }

      const [yearStr, monthStr, dayStr] = day.date.split('-')
      const date = new Date(
        Number(yearStr),
        Number(monthStr) - 1,
        Number(dayStr),
      )

      return `${dateFormatter.format(date)}: ${text}`
    })
  }, [yearData, t, dateFormatter])

  return (
    <div className={cn('contribution-graph', className)} {...divProps}>
      <div className="overflow-x-auto pb-2">
        <div className="grid grid-cols-1 sm:min-w-[848px]">
          <div
            aria-hidden="true"
            className="relative h-5 font-mono text-xs text-muted-foreground [--off:0] [--tot:var(--w)] max-sm:[--off:var(--h)] max-sm:[--tot:26]"
            style={
              {
                '--w': weeks,
                '--h': hiddenWeeks,
              } as React.CSSProperties
            }
          >
            {monthHeaders.map((header) => (
              <span
                className={cn(
                  'absolute top-0',
                  header.startWeek < hiddenWeeks && 'max-sm:hidden',
                )}
                key={`${monthFormatter.format(Date.UTC(2024, header.month, 1))}-${header.startWeek}`}
                style={{
                  left: `calc((${header.startWeek} - var(--off)) / var(--tot) * 100%)`,
                }}
              >
                {monthFormatter.format(Date.UTC(2024, header.month, 1))}
              </span>
            ))}
          </div>

          {isClient ? (
            <ul
              aria-label={t('label', { year: displayYear })}
              className="m-0 grid grid-flow-col grid-rows-7 list-none gap-px p-0 sm:gap-1"
              style={{
                gridAutoColumns: '1fr',
              }}
            >
              {yearData.map((dayData, index) => {
                const hidden = Math.floor(index / DAYS_IN_WEEK) < hiddenWeeks

                if (!dayData.date) {
                  return (
                    <li
                      aria-hidden="true"
                      className={hidden ? EMPTY_CELL_HIDDEN : EMPTY_CELL}
                      key={`empty-${Math.floor(index / DAYS_IN_WEEK)}-${index % DAYS_IN_WEEK}`}
                    />
                  )
                }

                const label = cellLabels[index]

                return (
                  <li
                    className={cellClass(dayData.level, hidden)}
                    key={dayData.date}
                    style={
                      dayData.level <= DIM_MAX_LEVEL
                        ? ({
                            '--d': `${(Math.floor(index / DAYS_IN_WEEK) * WAVE_COLUMN_STEP + (index % DAYS_IN_WEEK) * WAVE_ROW_STEP).toFixed(2)}s`,
                          } as React.CSSProperties)
                        : undefined
                    }
                    aria-label={label}
                    onMouseEnter={(e) => handleDayHover(dayData, e)}
                    onMouseLeave={handleDayLeave}
                    title={showTooltips ? label : undefined}
                  />
                )
              })}
            </ul>
          ) : (
            <div
              aria-hidden="true"
              className="aspect-(--ar-mobile) sm:aspect-(--ar)"
              style={
                {
                  '--ar': `${weeks} / ${DAYS_IN_WEEK}`,
                  '--ar-mobile': `${Math.min(weeks, MOBILE_WEEKS)} / ${DAYS_IN_WEEK}`,
                } as React.CSSProperties
              }
            />
          )}
        </div>
      </div>

      {showTooltips &&
        hoveredDay &&
        typeof document !== 'undefined' &&
        createPortal(
          <motion.div
            animate={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 1, scale: 1 }
            }
            className="pointer-events-none fixed z-9999 rounded-lg border bg-background px-3 py-2 text-foreground text-sm shadow-lg"
            exit={
              shouldReduceMotion
                ? { opacity: 0, transition: { duration: 0 } }
                : { opacity: 0, scale: 0.8 }
            }
            initial={
              shouldReduceMotion ? { opacity: 1 } : { opacity: 0, scale: 0.8 }
            }
            style={{
              left: `clamp(${TOOLTIP_SCREEN_MARGIN}px, ${tooltipPosition.x + TOOLTIP_OFFSET_X}px, calc(100vw - ${TOOLTIP_MAX_WIDTH + TOOLTIP_SCREEN_MARGIN}px))`,
              top: `${Math.max(TOOLTIP_SCREEN_MARGIN, tooltipPosition.y - TOOLTIP_OFFSET_Y)}px`,
            }}
            transition={
              shouldReduceMotion ? { duration: 0 } : { duration: 0.2 }
            }
          >
            <div className="font-semibold">
              {getContributionText(hoveredDay.count)}
            </div>
            <div className="text-foreground/70">
              {formatDate(hoveredDay.date)}
            </div>
          </motion.div>,
          document.body,
        )}

      {caption && (
        <p className="mt-5 font-mono text-sm text-muted-foreground">
          {caption}
        </p>
      )}
    </div>
  )
}
