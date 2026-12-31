import { CodeFileIcon } from '@components/ui/icons'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import { getTranslations } from 'next-intl/server'
import type { CSSProperties } from 'react'

const CONTROLLER = [
  ['@', 'Injectable', '()'],
  ['@Schema(', 'createOrderSchema', ')'],
  ['export class ', 'CreateOrderController', ' extends Controller {'],
  [
    '  constructor(private readonly ',
    'createOrderUseCase',
    ': CreateOrderUseCase) {',
  ],
  ['    super()', '', ''],
  ['  }', '', ''],
  ['', '', ''],
  ['  protected override async ', 'handle', '({'],
  ['    body: { ', 'email, items', ' },'],
]

const SCHEMA = [
  ['export const ', 'createOrderSchema', ' = z.object({'],
  ['  email: ', 'z.email()', ','],
  ['  items: ', 'z.array(itemSchema).min(1)', ','],
  ['})', '', ''],
]

export async function ValidationFigure() {
  const t = await getTranslations('solutions.figures.validation')

  return (
    <div className="relative h-[500px] overflow-hidden sm:h-[390px]">
      <div className="fig-surface absolute inset-x-4 top-10 bottom-0 flex flex-col overflow-hidden rounded-t-xl sm:flex-row md:inset-x-10">
        <Pane
          className="h-32 shrink-0 max-sm:border-b sm:h-auto sm:shrink sm:grow sm:border-r"
          code={CONTROLLER}
          path="controllers/create-order.controller.ts"
        />
        <Pane
          className="shrink-0 sm:w-[350px]"
          code={SCHEMA}
          path="controllers/schemas/create-order.schema.ts"
        />
      </div>

      <span className="pointer-events-none absolute inset-x-0 bottom-0 h-44 bg-linear-to-b from-transparent to-background to-90%" />

      <div className="fig-raised absolute right-8 bottom-2 w-60 rounded-xl p-4 text-[13px] md:right-14">
        <div className="text-muted-foreground">{t('email')}</div>
        <div className="relative mt-2 rounded-md border border-destructive/45 px-3 py-2 text-foreground">
          ana@
          <i
            className="fig-ping"
            style={
              {
                '--d': '.75s',
                '--s': '1.08',
                '--c': 'var(--destructive)',
              } as CSSProperties
            }
          />
        </div>
        <div
          className="fig-hop mt-1.5 text-destructive"
          style={{ '--d': '.8s' } as CSSProperties}
        >
          {t('error')}
        </div>
        <div className="mt-3 rounded-md bg-foreground/8 px-3 py-2 text-center text-muted-foreground">
          {t('submit')}
        </div>
      </div>
    </div>
  )
}

function Pane({
  path,
  code,
  className,
}: {
  path: string
  code: string[][]
  className: string
}) {
  return (
    <div
      className={cn('min-w-0 overflow-hidden border-foreground/8', className)}
    >
      <div className="flex items-center gap-2 border-b border-foreground/8 px-4 py-3 text-[13px] leading-none whitespace-nowrap text-foreground">
        <CodeFileIcon className="size-3.5 shrink-0 text-muted-foreground" />
        {path}
      </div>
      <div
        className={cn(
          'py-2.5 text-[11px] leading-6 whitespace-pre text-muted-foreground sm:text-xs sm:leading-6',
          jetBrainsMono.className,
        )}
      >
        {code.map(([before, value, after], index) => (
          <div
            className={cn(
              'relative px-4',
              index === 1 &&
                'bg-primary/8 shadow-[inset_2px_0_0_var(--primary)]',
            )}
            key={before}
          >
            {before || ' '}
            <span className={index === 1 ? 'text-primary' : 'text-foreground'}>
              {value}
            </span>
            {after}
            {index === 1 && (
              <i
                className="fig-beam bottom-0 left-4 h-px w-20"
                style={{ '--x': '220px', '--t': '.9s' } as CSSProperties}
              />
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
