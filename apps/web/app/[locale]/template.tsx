import type { ReactNode } from 'react'

/** Re-mounts on every navigation, so `.t-page` replays the enter animation (Nuxt pageTransition). */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="t-page">{children}</div>
}
