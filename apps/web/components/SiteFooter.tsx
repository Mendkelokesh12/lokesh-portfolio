import Link from 'next/link'
import type { Locale } from '@portfolio/shared'

const LINK = 'inline-flex items-center min-h-[40px] no-underline hover:text-text-primary'

export default function SiteFooter({ locale }: { locale: Locale }) {
  const base = locale === 'fr' ? '/fr' : ''
  return (
    <footer className="mt-[64px] pt-[48px] [border-top:var(--hairline)]">
      <p className="mt-0 mx-0 mb-2">{locale === 'fr' ? 'Un projet en tête ?' : 'Have a project in mind?'}</p>
      <a
        className="inline-block max-w-full [overflow-wrap:anywhere] text-text-primary font-display text-[clamp(22px,4.5vw,40px)] tracking-[-0.02em] no-underline hover:text-accent"
        href="mailto:lokeshmendke2003@gmail.com"
      >
        lokeshmendke2003@gmail.com
      </a>
      <nav
        className="flex flex-wrap gap-x-6 gap-y-0 mt-6 mx-0 mb-4 text-[14px]"
        aria-label={locale === 'fr' ? 'Pied de page' : 'Footer'}
      >
        <Link href={`${base}/work`} className={LINK}>{locale === 'fr' ? 'Projets' : 'Work'}</Link>
        <Link href={`${base}/writings`} className={LINK}>{locale === 'fr' ? 'Carnet' : 'Field notes'}</Link>
        <Link href={`${base}/services`} className={LINK}>Services</Link>
        <Link href={`${base}/audit`} className={LINK}>Audit</Link>
        <a href="https://github.com/Mendkelokesh12" target="_blank" rel="noopener noreferrer" className={LINK}>
          {locale === 'fr' ? 'GitHub (Personnel)' : 'GitHub (Personal)'}
        </a>
        <a href="https://github.com/lokeshmoss" target="_blank" rel="noopener noreferrer" className={LINK}>
          {locale === 'fr' ? 'GitHub (Professionnel)' : 'GitHub (Professional)'}
        </a>
        <a href="https://www.linkedin.com/in/lokesh-mendake-1020a226b/" target="_blank" rel="noopener noreferrer" className={LINK}>LinkedIn</a>
      </nav>
      <p className="mono">Nagpur, IN · 21.15° N, 79.09° E · UTC+5:30</p>
    </footer>
  )
}
