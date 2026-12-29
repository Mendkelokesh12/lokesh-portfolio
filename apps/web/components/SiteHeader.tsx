'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import type { Locale } from '@portfolio/shared'
import ThemeSwitcher from '@/components/ThemeSwitcher'

const NAV = [
  { path: '/', en: 'Home', fr: 'Accueil' },
  { path: '/work', en: 'Work', fr: 'Projets' },
  { path: '/services', en: 'Services', fr: 'Services' },
  { path: '/about', en: 'About', fr: 'À propos' },
  { path: '/writings', en: 'Writings', fr: 'Carnet' },
  { path: '/audit', en: 'Contact', fr: 'Contact' },
] as const

const ICON_LINK =
  'grid place-items-center w-[36px] h-[36px] [border:var(--hairline)] rounded-[8px] text-text-secondary hover:border-phosphor-50 hover:text-accent [@media(max-width:620px)]:hidden'

export default function SiteHeader({ locale }: { locale: Locale }) {
  const pathname = usePathname() || '/'
  const enPath = pathname.replace(/^\/(?:en|fr)(?=\/|$)/, '') || '/'

  const links = NAV.map((item) => ({
    path: item.path,
    label: item[locale],
    to: locale === 'fr' ? (item.path === '/' ? '/fr' : `/fr${item.path}`) : item.path,
    current: item.path === '/' ? enPath === '/' : enPath === item.path || enPath.startsWith(`${item.path}/`),
  }))

  return (
    <header className="sticky top-0 z-40 [border-bottom:var(--hairline)] bg-(--color-header-bg) backdrop-blur-[14px]">
      <div className="flex items-center justify-between gap-3 w-full max-w-(--page-max) mx-auto py-2 px-(--gutter)">
        <Link
          href={locale === 'fr' ? '/fr' : '/'}
          className="flex items-center gap-[10px] min-w-0 min-h-[44px] text-text-primary font-display font-semibold whitespace-nowrap no-underline"
        >
          Lokesh Mendake<span className="text-text-muted [font:400_12px_var(--font-geist-mono)] [@media(max-width:620px)]:hidden">@lokeshnix</span>
        </Link>
        <nav
          className="flex self-stretch gap-1 [@media(max-width:1040px)]:hidden"
          aria-label={locale === 'fr' ? 'Navigation principale' : 'Primary'}
        >
          {links.map((link) => (
            <Link
              key={link.path}
              href={link.to}
              className={`relative flex items-center px-3 text-[14px] no-underline [transition:color_var(--duration-quick)_var(--ease-out)] after:content-[''] after:absolute after:right-3 after:bottom-[-9px] after:left-3 after:h-[2px] after:bg-accent after:[transition:transform_var(--duration-fast)_var(--ease-out)] ${
                link.current
                  ? 'is-current text-accent after:[transform:scaleX(1)]'
                  : 'text-text-muted hover:text-text-primary after:[transform:scaleX(0)]'
              }`}
              aria-current={link.current ? 'page' : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-3">
          <Link
            href={locale === 'fr' ? '/fr/audit' : '/audit'}
            className="inline-flex items-center gap-2 min-h-[32px] px-3 rounded-[999px] [border:var(--hairline)] text-text-secondary text-[12px] whitespace-nowrap no-underline"
          >
            <span className="w-[6px] h-[6px] rounded-[50%] bg-status-success" aria-hidden="true" />
            {locale === 'fr' ? 'Disponible' : 'Open for work'}
          </Link>
          <a
            href="/Lokesh-Mendake-Resume.pdf"
            download="Lokesh-Mendake-Resume.pdf"
            className="inline-flex items-center gap-1.5 min-h-[34px] px-3 rounded-[999px] border border-solid border-phosphor-outline bg-[rgb(var(--phosphor)/0.07)] text-accent [font:500_12px_var(--font-geist-mono)] whitespace-nowrap no-underline transition-[border-color,background-color,transform] duration-(--duration-quick) ease-out hover:border-phosphor-50 hover:bg-[rgb(var(--phosphor)/0.14)] active:scale-(--scale-press)"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M12 3v12m0 0-4-4m4 4 4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2" />
            </svg>
            {locale === 'fr' ? 'CV' : 'Resume'}
          </a>
          <ThemeSwitcher locale={locale} />
          <a
            className={ICON_LINK}
            href="https://github.com/Mendkelokesh12"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={locale === 'fr' ? 'GitHub (Personnel — Mendkelokesh12)' : 'GitHub (Personal — Mendkelokesh12)'}
            title={locale === 'fr' ? 'GitHub Personnel (@Mendkelokesh12)' : 'Personal GitHub (@Mendkelokesh12)'}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12c0 4.43 2.86 8.16 6.84 9.49.5.09.69-.21.69-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.26-.45-1.28.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 22 12c0-5.52-4.48-10-10-10Z" />
            </svg>
          </a>
          <a
            className="inline-flex items-center gap-1 h-[36px] px-2 [border:var(--hairline)] rounded-[8px] text-text-secondary [font:500_11px_var(--font-geist-mono)] no-underline hover:border-phosphor-50 hover:text-accent [@media(max-width:620px)]:hidden"
            href="https://github.com/lokeshmoss"
            target="_blank"
            rel="noopener noreferrer"
            aria-label={locale === 'fr' ? 'GitHub (Professionnel — lokeshmoss)' : 'GitHub (Professional — lokeshmoss)'}
            title={locale === 'fr' ? 'GitHub Professionnel (@lokeshmoss)' : 'Professional GitHub (@lokeshmoss)'}
          >
            <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M12 2C6.48 2 2 6.48 2 12c0 4.43 2.86 8.16 6.84 9.49.5.09.69-.21.69-.48v-1.86c-2.78.6-3.37-1.18-3.37-1.18-.45-1.16-1.11-1.47-1.11-1.47-.91-.62.07-.61.07-.61 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.08 2.91.83.09-.65.35-1.09.64-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.09.39-1.98 1.03-2.68-.1-.26-.45-1.28.1-2.65 0 0 .84-.27 2.75 1.02a9.6 9.6 0 0 1 5 0c1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.65.64.7 1.03 1.59 1.03 2.68 0 3.84-2.34 4.69-4.57 4.93.36.31.68.92.68 1.85v2.75c0 .27.18.58.69.48A10 10 0 0 0 22 12c0-5.52-4.48-10-10-10Z" />
            </svg>
            <span>PRO</span>
          </a>
          <a
            className={ICON_LINK}
            href="https://www.linkedin.com/in/lokesh-mendake-1020a226b/"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M20.45 20.45h-3.56v-5.57c0-1.33-.02-3.04-1.85-3.04-1.85 0-2.14 1.45-2.14 2.94v5.67H9.35V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45Z" />
            </svg>
          </a>
        </div>
      </div>
    </header>
  )
}
