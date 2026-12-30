import { CountUp } from '@components/ui/count-up'
import { FigureCard } from '@components/ui/figure-card'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'
import type { ComponentType } from 'react'

interface ProofStatProps {
  value?: string
  label: string
  note: string
  figure: ComponentType
}

export function ProofStat({
  value,
  label,
  note,
  figure: Figure,
}: ProofStatProps) {
  return (
    <FigureCard>
      <div aria-hidden="true" className="relative select-none">
        <Figure />
      </div>
      <div className="relative flex items-start gap-5 p-6 md:px-10 md:pb-10">
        {value && (
          <strong className="stat">
            <CountUp value={value} />
          </strong>
        )}
        <div className="min-w-0 pt-1">
          <div className="text-[17px] leading-tight font-semibold">{label}</div>
          <div className={cn('stat-note', jetBrainsMono.className)}>{note}</div>
        </div>
      </div>
    </FigureCard>
  )
}
