import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import type { CSSProperties } from 'react'

const CHECKS = [
  { step: 'lint', tool: 'biome check', result: '0 issues' },
  { step: 'types', tool: 'tsc --noEmit', result: '0 errors' },
  { step: 'tests', tool: 'vitest', result: 'passed' },
  { step: 'build', tool: 'next build', result: 'done' },
] as const

export function ReleaseFigure({ label }: { label: string }) {
  return (
    <figure
      role="img"
      aria-label={label}
      className={cn(
        'ak-release relative w-full overflow-x-clip opacity-100 dark:opacity-85',
        jetBrainsMono.className,
      )}
    >
      <span aria-hidden="true" className="ak-release-dots" />

      <div aria-hidden="true" className="ak-release-card relative w-full">
        <div className="ak-release-face overflow-hidden">
          <div className="flex items-center gap-2 border-b border-border px-4 py-3">
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="size-2.5 rounded-full bg-border" />
            <span className="ml-3 text-xs text-muted-foreground">
              ~/portfolio
            </span>
            <span className="ml-auto rounded-full border border-border px-2 py-0.5 text-[11px] text-muted-foreground">
              main
            </span>
          </div>

          <div className="space-y-2.5 px-5 pt-5 pb-6 text-[13px] leading-5">
            <p
              className="ak-release-line"
              style={{ '--i': 0 } as CSSProperties}
            >
              <span className="text-muted-foreground">$</span>{' '}
              <span className="text-foreground">pnpm release</span>
            </p>

            {CHECKS.map(({ step, tool, result }, index) => (
              <p
                key={step}
                className="ak-release-line ak-term-row"
                style={{ '--i': index + 1 } as CSSProperties}
              >
                <span className="text-primary">✓</span>
                <span className="text-foreground">{step}</span>
                <span className="hidden truncate text-muted-foreground sm:block">
                  {tool}
                </span>
                <span className="whitespace-nowrap text-body">{result}</span>
              </p>
            ))}

            <p
              className="ak-release-line ak-term-row"
              style={{ '--i': CHECKS.length + 1 } as CSSProperties}
            >
              <span className="flex justify-center">
                <span className="ak-pulse-dot block size-2 rounded-full bg-primary text-primary" />
              </span>
              <span className="text-foreground">deploy</span>
              <span className="hidden truncate text-muted-foreground sm:block">
                production
              </span>
              <span className="whitespace-nowrap text-primary">live</span>
            </p>

            <p
              className="ak-release-line pt-2"
              style={{ '--i': CHECKS.length + 2 } as CSSProperties}
            >
              <span className="text-muted-foreground">$</span>{' '}
              <span className="ak-release-cursor inline-block h-4 w-2 translate-y-[3px] bg-foreground" />
            </p>
          </div>
        </div>
      </div>
    </figure>
  )
}
