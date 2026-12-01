'use client'

import type React from 'react'
import { useEffect } from 'react'

export function AosProvider({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('aos-animate')
            observer.unobserve(entry.target)
          }
        }
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' },
    )

    const observedSet = new WeakSet()
    let settled = false

    const showNow = (el: HTMLElement) => {
      el.style.transition = 'none'
      el.classList.add('aos-animate')
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          el.style.removeProperty('transition')
        })
      })
    }

    const observeElements = () => {
      const elements = document.querySelectorAll<HTMLElement>('[data-aos]')
      for (const el of elements) {
        if (!observedSet.has(el)) {
          if (el.getBoundingClientRect().top < window.innerHeight) {
            if (settled) {
              showNow(el)
            } else {
              el.classList.add('aos-animate')
            }
          } else {
            observer.observe(el)
          }
          observedSet.add(el)
        }
      }
    }

    observeElements()
    const settle = window.setTimeout(() => {
      settled = true
    }, 1500)

    const mutationObserver = new MutationObserver(() => {
      observeElements()
    })

    mutationObserver.observe(document.body, {
      childList: true,
      subtree: true,
    })

    return () => {
      window.clearTimeout(settle)
      observer.disconnect()
      mutationObserver.disconnect()
    }
  }, [])

  return <>{children}</>
}
