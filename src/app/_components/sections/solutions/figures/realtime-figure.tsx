import { BoltIcon } from '@components/ui/icons'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const MESSAGES = [
  { key: 'm1', from: 'Ana' },
  { key: 'm2', from: 'Bruno' },
  { key: 'm3', from: 'Ana' },
] as const

export function RealtimeFigure() {
  return (
    <div className="relative flex h-[580px] flex-col overflow-hidden px-6 pt-10 max-lg:mx-auto max-lg:max-w-96 lg:h-auto lg:min-h-0 lg:flex-1 lg:px-8 lg:pt-18">
      <Client name="Ana" className="mr-8" arrival="1s" />

      <div className="relative flex h-28 shrink-0 items-center justify-center lg:h-50">
        <i className="absolute inset-y-0 w-px bg-foreground/15" />
        <i
          className="fig-beam top-0 h-6 w-0.5 [--y:88px] lg:[--y:176px]"
          style={{ '--t': '.8s', '--d': '.4s' } as CSSProperties}
        />
        <span className="fig-raised relative grid size-14 place-items-center rounded-2xl text-primary">
          <BoltIcon className="size-6 fill-current" />
          <i
            className="fig-ping"
            style={{ '--d': '.7s', '--s': '1.35' } as CSSProperties}
          />
        </span>
        <span
          className={cn(
            'absolute left-1/2 ml-11 text-xs text-muted-foreground',
            jetBrainsMono.className,
          )}
        >
          sendMessage
        </span>
      </div>

      <Client name="Bruno" className="ml-8" arrival="2.1s" />
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-linear-to-b from-transparent to-background to-92%" />
    </div>
  )
}

async function Client({
  name,
  arrival,
  className,
}: {
  name: string
  arrival: string
  className: string
}) {
  const t = await getTranslations('solutions.figures.realtime')

  return (
    <div
      className={cn(
        'fig-raised shrink-0 rounded-xl text-[13px] lg:text-sm',
        className,
      )}
    >
      <div className="flex items-center gap-2 border-b border-foreground/8 px-4 py-3 leading-none lg:px-5 lg:py-4 text-muted-foreground">
        <span className="mr-auto font-medium text-foreground">{name}</span>
        <i className="size-1.5 rounded-full bg-primary" />
        {t('connected')}
      </div>
      <div className="space-y-2.5 p-4 lg:space-y-3 lg:p-5">
        {MESSAGES.map(({ key, from }, index) => (
          <div
            className={cn(
              'bubble',
              from === name ? 'ml-auto bg-primary/15' : 'bg-foreground/8',
              index === MESSAGES.length - 1 && 'fig-msg',
            )}
            key={key}
            style={
              index === MESSAGES.length - 1
                ? ({ '--t': arrival } as CSSProperties)
                : undefined
            }
          >
            {t(key)}
          </div>
        ))}
      </div>
    </div>
  )
}
