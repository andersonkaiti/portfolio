import { PageTransition } from '@components/motion/page-transition'
import { Skeleton } from '@components/ui/skeleton'
import { LoadingTitle } from '../_components/loading-title'
import { ProjectLoadingSkeleton } from './_components/loading-skeleton'

export default function LoadingSkeleton() {
  return (
    <PageTransition>
      <div
        aria-busy="true"
        className="mx-auto w-full max-w-6xl px-6 md:px-10 pt-[72px] pb-28"
      >
        <div className="flex w-full flex-col gap-8">
          <Skeleton className="h-6 w-16 rounded-md bg-skeleton" />
          <LoadingTitle page="projects" />

          <div className="flex w-full items-center gap-2">
            <Skeleton className="h-9 w-full rounded-md bg-skeleton" />
            <Skeleton className="h-9 w-[130px] shrink-0 rounded-md bg-skeleton" />
          </div>

          <div className="mt-10">
            <ProjectLoadingSkeleton />
          </div>
        </div>
      </div>
    </PageTransition>
  )
}
