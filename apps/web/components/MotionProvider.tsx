'use client'

import { gsap } from 'gsap'
import { Flip } from 'gsap/Flip'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { usePathname } from 'next/navigation'
import { type ReactNode, useEffect, useRef } from 'react'
import {
  destroySmoothScroll,
  initSmoothScroll,
  MOTION,
  resumeSmoothScroll,
  scrollToTarget,
} from '@/lib/motion'

let registered = false
function registerGsap() {
  if (registered) return
  registered = true
  gsap.registerPlugin(ScrollTrigger, Flip)
  gsap.defaults({ ease: MOTION.ease, duration: MOTION.overlay })
}

/**
 * Port of plugins/gsap.client.ts + the app.vue route watcher: registers GSAP plugins,
 * boots Lenis smooth scroll once, and on every route change resumes scrolling,
 * jumps to the top and refreshes ScrollTrigger once the new page has laid out.
 */
export default function MotionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname()
  const firstRender = useRef(true)

  useEffect(() => {
    registerGsap()
    initSmoothScroll()
    return () => destroySmoothScroll()
  }, [])

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false
      return
    }
    resumeSmoothScroll()
    scrollToTarget(0, { immediate: true })
    const raf = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(raf)
  }, [pathname])

  return <>{children}</>
}
