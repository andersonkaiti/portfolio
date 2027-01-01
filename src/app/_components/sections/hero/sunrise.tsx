'use client'

import { useDotArt } from '@hooks/use-dot-art'
import art from './sunrise.png'

export function Sunrise() {
  const ref = useDotArt<HTMLDivElement>(art)

  return (
    <div
      ref={ref}
      aria-hidden="true"
      className="sunrise pointer-events-none relative -z-10 -mx-6 h-[155px] self-stretch md:-mx-10 md:h-[206px]"
    >
      <div className="absolute inset-x-0 -bottom-[120px] flex justify-center overflow-x-clip md:-bottom-40">
        <canvas className="shrink-0" />
      </div>
    </div>
  )
}
