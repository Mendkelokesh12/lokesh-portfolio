'use client'

import { type RefObject, useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/motion'

/**
 * Loads GSAP + ScrollTrigger on the client. These are module singletons, and
 * registerPlugin() is safe to call more than once.
 */
export async function loadGsap() {
  const [{ gsap }, { ScrollTrigger }] = await Promise.all([import('gsap'), import('gsap/ScrollTrigger')])
  gsap.registerPlugin(ScrollTrigger)
  return { gsap, ScrollTrigger }
}

export type GsapApi = Awaited<ReturnType<typeof loadGsap>>

/**
 * Runs GSAP setup inside a context scoped to `root` and reverts it on unmount.
 * Does nothing when the visitor prefers reduced motion, so SSR markup stays as painted.
 * Safe under React StrictMode double-mount (the first context is reverted).
 */
export function useGsapContext(
  root: RefObject<HTMLElement | null>,
  setup: (api: GsapApi, el: HTMLElement) => void,
  deps: ReadonlyArray<unknown> = [],
) {
  const setupRef = useRef(setup)
  setupRef.current = setup

  useEffect(() => {
    let disposed = false
    let revert = () => {}
    if (prefersReducedMotion()) return
    void loadGsap().then((api) => {
      const el = root.current
      if (disposed || !el) return
      const ctx = api.gsap.context(() => setupRef.current(api, el), el)
      revert = () => ctx.revert()
    })
    return () => {
      disposed = true
      revert()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}

/**
 * Reveals [data-reveal] blocks as they scroll into view. Only blocks still below the
 * fold are hidden first, so nothing the visitor already sees flashes out.
 * [data-count="60"] elements count up once from zero.
 */
export function useScrollReveal(root: RefObject<HTMLElement | null>, deps: ReadonlyArray<unknown> = []) {
  useGsapContext(root, ({ gsap, ScrollTrigger }, el) => {
    const below = Array.from(el.querySelectorAll<HTMLElement>('[data-reveal]'))
      .filter((node) => node.getBoundingClientRect().top > window.innerHeight * 0.92)

    if (below.length) {
      gsap.set(below, { opacity: 0, y: 12 })
      ScrollTrigger.batch(below, {
        start: 'top 92%',
        once: true,
        onEnter: (batch) => gsap.to(batch, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out', stagger: 0.08 }),
      })
    }

    el.querySelectorAll<HTMLElement>('[data-count]').forEach((node) => {
      const end = Number(node.dataset.count)
      const state = { v: 0 }
      gsap.to(state, {
        v: end,
        duration: 1.2,
        ease: 'power2.out',
        scrollTrigger: { trigger: node, start: 'top 95%', once: true },
        onStart: () => { node.textContent = '0' },
        onUpdate: () => { node.textContent = String(Math.round(state.v)) },
      })
    })
  }, deps)
}
