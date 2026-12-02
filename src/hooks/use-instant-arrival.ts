'use client'

import { useState } from 'react'

export function useInstantArrival() {
  const [instant] = useState(
    () =>
      typeof document !== 'undefined' &&
      document.documentElement.hasAttribute('data-instant'),
  )

  return instant
}
