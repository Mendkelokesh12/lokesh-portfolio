'use client'

import { type ReactNode, useSyncExternalStore } from 'react'

const subscribe = () => () => {}

/**
 * Renders children only in the browser, after hydration (port of Nuxt <ClientOnly>).
 * Use for canvas/WebGL widgets whose markup should not be server rendered.
 */
export default function ClientOnly({ children, fallback = null }: { children: ReactNode; fallback?: ReactNode }) {
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)
  return <>{mounted ? children : fallback}</>
}
