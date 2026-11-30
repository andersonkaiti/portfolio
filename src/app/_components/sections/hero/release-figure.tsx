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
        'ak-release relative -mr-6 w-[calc(100%+1.5rem)] overflow-x-clip',
        jetBrainsMono.className,
      )}
    >
      <span aria-hidden="true" className="ak-release-dots" />

      <div
        aria-hidden="true"
        className="ak-release-card relative min-h-[420px] w-[max(100%,560px)] overflow-hidden rounded-tl-2xl border-t border-l border-border bg-[color-mix(in_srgb,var(--foreground)_5%,var(--background))]"
      >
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
          <p className="ak-release-line" style={{ '--i': 0 } as CSSProperties}>
            <span className="text-muted-foreground">$</span>{' '}
            <span className="text-foreground">pnpm release</span>
          </p>

          {CHECKS.map(({ step, tool, result }, index) => (
            <p
              key={step}
              className="ak-release-line grid grid-cols-[1rem_4.5rem_8rem_auto] items-center justify-start gap-x-2"
              style={{ '--i': index + 1 } as CSSProperties}
            >
              <span className="text-primary">✓</span>
              <span className="text-foreground">{step}</span>
              <span className="truncate text-muted-foreground">{tool}</span>
              <span className="text-body">{result}</span>
            </p>
          ))}

          <p
            className="ak-release-line grid grid-cols-[1rem_4.5rem_8rem_auto] items-center justify-start gap-x-2"
            style={{ '--i': CHECKS.length + 1 } as CSSProperties}
          >
            <span className="flex justify-center">
              <span className="ak-pulse-dot block size-2 rounded-full bg-primary text-primary" />
            </span>
            <span className="text-foreground">deploy</span>
            <span className="truncate text-muted-foreground">production</span>
            <span className="text-primary">live</span>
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
    </figure>
  )
}
