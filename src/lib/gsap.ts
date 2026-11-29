'use client'

import { useGSAP } from '@gsap/react'
import gsap from 'gsap'

gsap.registerPlugin(useGSAP)

export const MOTION_OK = '(prefers-reduced-motion: no-preference)'

export { gsap, useGSAP }
