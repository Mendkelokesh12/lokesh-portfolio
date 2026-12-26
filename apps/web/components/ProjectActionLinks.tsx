'use client'

import type { Locale } from '@portfolio/shared'
import type { MouseEvent } from 'react'
import styles from './ProjectActionLinks.module.css'

const stop = (e: MouseEvent) => e.stopPropagation()

function ExtIcon() {
  return (
    <svg className={styles.ext} width="11" height="11" viewBox="0 0 12 12" fill="none" aria-hidden="true">
      <path d="M3.5 8.5L8.5 3.5M8.5 3.5H4.25M8.5 3.5V7.75" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export default function ProjectActionLinks({
  liveUrl = undefined,
  repoUrl = undefined,
  projectName,
  locale,
  variant = 'pill',
}: {
  liveUrl?: string
  repoUrl?: string
  projectName: string
  locale: Locale
  variant?: 'pill' | 'icon'
}) {
  if (!liveUrl && !repoUrl) return null

  const liveLabel = locale === 'fr' ? 'Site en ligne' : 'Live'
  const repoLabel = 'GitHub'
  const liveAriaLabel =
    locale === 'fr'
      ? `Voir le déploiement en ligne de ${projectName} (s’ouvre dans un nouvel onglet)`
      : `Visit live deployment for ${projectName} (opens in a new tab)`
  const repoAriaLabel =
    locale === 'fr'
      ? `Voir le dépôt GitHub de ${projectName} (s’ouvre dans un nouvel onglet)`
      : `View ${projectName} repository on GitHub (opens in a new tab)`

  return (
    <div className={`${styles.wrap} ${variant === 'icon' ? styles.isIcon : ''} is-${variant}`}>
      {liveUrl && (
        <a
          href={liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.link} is-live`}
          aria-label={liveAriaLabel}
          title={liveLabel}
          onClick={stop}
        >
          <svg className={styles.icon} width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.65" />
            <path d="M3.2 12h17.6M12 2.75a13.5 13.5 0 0 1 3.6 9.25A13.5 13.5 0 0 1 12 21.25a13.5 13.5 0 0 1-3.6-9.25A13.5 13.5 0 0 1 12 2.75Z" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          {variant !== 'icon' && <span>{liveLabel}</span>}
          {variant !== 'icon' && <ExtIcon />}
        </a>
      )}

      {repoUrl && (
        <a
          href={repoUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={`${styles.link} is-repo`}
          aria-label={repoAriaLabel}
          title={repoLabel}
          onClick={stop}
        >
          <svg className={styles.icon} width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.475 2 2 6.475 2 12c0 4.425 2.8625 8.1625 6.8375 9.4875.5.0875.6875-.2125.6875-.475 0-.2375-.0125-1.025-.0125-1.8625-2.5125.4625-3.1625-.6125-3.3625-1.175-.1125-.2875-.6-1.175-1.025-1.4125-.35-.1875-.85-.65-.0125-.6625.7875-.0125 1.35.725 1.5375 1.025.9 1.5125 2.3375 1.0875 2.9125.825.0875-.65.35-1.0875.6375-1.3375-2.225-.25-4.55-1.1125-4.55-4.9375 0-1.0875.3875-1.9875 1.025-2.6875-.1-.25-.45-1.275.1-2.65 0 0 .8375-.2625 2.75 1.025.8-.225 1.65-.3375 2.5-.3375.85 0 1.7.1125 2.5.3375 1.9125-1.3 2.75-1.025 2.75-1.025.55 1.375.2 2.4.1 2.65.6375.7 1.025 1.5875 1.025 2.6875 0 3.8375-2.3375 4.6875-4.5625 4.9375.3625.3125.675.9125.675 1.85 0 1.3375-.0125 2.4125-.0125 2.75 0 .2625.1875.575.6875.475A10.013 10.013 0 0 0 22 12c0-5.525-4.475-10-10-10Z" />
          </svg>
          {variant !== 'icon' && <span>{repoLabel}</span>}
          {variant !== 'icon' && <ExtIcon />}
        </a>
      )}
    </div>
  )
}
