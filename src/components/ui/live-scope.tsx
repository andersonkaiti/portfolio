'use client'

import { type ComponentProps, useEffect, useRef } from 'react'

export function LiveScope(props: ComponentProps<'div'>) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const root = ref.current

    if (!root) {
      return
    }

    const observer = new IntersectionObserver(([entry]) => {
      root.toggleAttribute('data-live', Boolean(entry?.isIntersecting))
    })
    observer.observe(root)

    return () => observer.disconnect()
  }, [])

  return <div ref={ref} {...props} />
}
