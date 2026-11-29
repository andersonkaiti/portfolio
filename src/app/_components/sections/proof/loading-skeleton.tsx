import { Skeleton } from '@components/ui/skeleton'

const SUMMARY_WIDTHS = ['w-32', 'w-24', 'w-36', 'w-16']

export function LoadingSkeleton() {
  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-6">
        <div>
          <Skeleton className="h-[clamp(48px,5vw,72px)] w-[clamp(160px,18vw,230px)] rounded-lg" />
          <Skeleton className="mt-3 h-4 w-52" />
        </div>

        <div className="flex flex-wrap gap-x-12 gap-y-6">
          {SUMMARY_WIDTHS.map((width) => (
            <div key={width}>
              <Skeleton className={`h-8 ${width}`} />
              <Skeleton className="mt-2 h-4 w-24" />
            </div>
          ))}
        </div>
      </div>

      <Skeleton className="mt-10 h-[200px] w-full rounded-lg" />

      <Skeleton className="mt-5 h-4 w-56" />
    </>
  )
}
