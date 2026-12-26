'use client'

import { type RefObject, useEffect } from 'react'
import { mountReveals } from '@/lib/reveal'

/**
 * React wrapper around lib/reveal.ts `mountReveals`:
 * [data-reveal], [data-reveal-stagger] and [data-magnetic] inside `root`.
 */
export function useReveals(root: RefObject<HTMLElement | null>, deps: ReadonlyArray<unknown> = []) {
  useEffect(() => {
    const cleanup = mountReveals(root.current)
    return cleanup
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps)
}
