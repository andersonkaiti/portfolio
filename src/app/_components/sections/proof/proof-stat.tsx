import { IsoIcon, type IsoIconKind } from '@components/iso/iso-icon'
import { CountUp } from '@components/ui/count-up'
import { jetBrainsMono } from '@lib/fonts'
import { cn } from 'cn'

interface ProofStatProps {
  value: string
  label: string
  note: string
  large?: boolean
  icon?: IsoIconKind
}

export function ProofStat({ value, label, note, large, icon }: ProofStatProps) {
  return (
    <div className="group ak-dotcell relative h-full overflow-hidden bg-background">
      <div
        className={cn(
          'flex h-full gap-4 p-8 transition-transform duration-500 ease-out group-hover:scale-[1.05] md:p-10',
          large
            ? 'flex-col md:flex-row md:items-center md:justify-between'
            : 'flex-col justify-between',
        )}
      >
        {icon && !large && (
          <IsoIcon
            kind={icon}
            className="-ml-3 w-32 self-start [&_svg]:h-auto [&_svg]:w-full"
          />
        )}
        <div className="flex min-w-0 flex-col gap-3">
          <strong
            className={cn(
              'font-display leading-[0.9] font-bold tracking-[-0.05em] text-primary tabular-nums',
              large
                ? 'text-[clamp(44px,5.4vw,72px)]'
                : 'text-[clamp(28px,3vw,38px)]',
            )}
          >
            <CountUp value={value} />
          </strong>
          <div className="text-[17px] leading-tight font-semibold">{label}</div>
          <div
            className={cn(
              '-mt-1.5 text-[13px] leading-normal text-muted-foreground',
              jetBrainsMono.className,
            )}
          >
            {note}
          </div>
        </div>
        {icon && large && (
          <IsoIcon
            kind={icon}
            className="w-[200px] shrink-0 self-start md:self-center [&_svg]:h-auto [&_svg]:w-full"
          />
        )}
      </div>
    </div>
  )
}
