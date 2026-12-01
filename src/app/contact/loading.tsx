import { PageTransition } from '@components/motion/page-transition'
import { InfoPageLoading } from '../_components/info-page-loading'

export default function Loading() {
  return (
    <PageTransition>
      <InfoPageLoading page="contact" />
    </PageTransition>
  )
}
