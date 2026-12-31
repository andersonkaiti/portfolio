import {
  BikeIcon,
  CheckIcon,
  type Icon as DrawnIcon,
  PanelIcon,
  ParcelIcon,
  PhoneIcon,
} from '@components/ui/icons'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

type State = 'done' | 'active' | 'next'

const APPS: {
  key: 'customer' | 'panel' | 'courier'
  icon: DrawnIcon
  steps: { key: string; state: State; at?: string }[]
}[] = [
  {
    key: 'customer',
    icon: PhoneIcon,
    steps: [{ key: 'placed', state: 'done', at: '.45s' }],
  },
  {
    key: 'panel',
    icon: PanelIcon,
    steps: [{ key: 'assigned', state: 'done', at: '.7s' }],
  },
  {
    key: 'courier',
    icon: BikeIcon,
    steps: [
      { key: 'onTheWay', state: 'active', at: '1.05s' },
      { key: 'delivered', state: 'next' },
    ],
  },
]

export async function DeliveryFigure() {
  const t = await getTranslations('solutions.figures.delivery')

  return (
    <div className="relative h-[330px] overflow-hidden px-6 pt-10 text-sm">
      <div className="mx-auto w-fit">
        <div className="flex items-center gap-3 font-medium text-foreground">
          <span className="fig-raised grid size-8 place-items-center rounded-full">
            <ParcelIcon className="size-4" />
          </span>
          {t('order')}
        </div>
        <div className="relative ml-4 border-l border-foreground/15 pl-6">
          <i
            className="fig-beam top-0 -left-[1.5px] h-8 w-0.5"
            style={{ '--y': '190px', '--t': '1.3s' } as CSSProperties}
          />
          {APPS.map(({ key, icon: Icon, steps }) => (
            <div className="pt-4" key={key}>
              <div className="elbow relative flex items-center gap-2.5 text-foreground [--reach:25px]">
                <Icon className="size-4 text-muted-foreground" />
                {t(key)}
              </div>
              <div className="ml-2 border-l border-foreground/15 pl-5">
                {steps.map((step) => (
                  <div
                    className={cn(
                      'elbow relative mt-2.5 flex items-center gap-2.5 [--reach:21px]',
                      step.state === 'active'
                        ? 'text-foreground'
                        : 'text-muted-foreground',
                    )}
                    key={step.key}
                  >
                    <Status state={step.state} at={step.at} />
                    {t(step.key)}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-linear-to-b from-transparent to-background to-90%" />
    </div>
  )
}

function Status({ state, at }: { state: State; at?: string }) {
  return (
    <span
      className={cn(
        'relative grid size-4 place-items-center rounded-full border',
        state === 'done' && 'border-transparent bg-foreground/15',
        state === 'active' && 'border-primary',
        state === 'next' && 'border-foreground/30',
      )}
    >
      {at && (
        <i
          className="fig-ping"
          style={{ '--d': at, '--s': '2.2' } as CSSProperties}
        />
      )}
      {state === 'done' && <CheckIcon className="size-2.5" strokeWidth={3} />}
      {state === 'active' && (
        <span className="h-2 w-1 translate-x-0.5 rounded-r-full bg-primary" />
      )}
    </span>
  )
}
