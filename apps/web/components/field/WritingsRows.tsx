'use client'

import Link from 'next/link'
import { useMemo, useRef } from 'react'
import { ARTICLE_TAGS, formatDate, getWritings, type Locale } from '@portfolio/shared'
import { useGsapContext } from '@/hooks/useScrollReveal'
import SiteDock from '../SiteDock'
import SiteFooter from '../SiteFooter'
import SiteHeader from '../SiteHeader'

export default function WritingsRows({ locale }: { locale: Locale }) {
  const fr = locale === 'fr'
  const list = useMemo(() => Object.values(getWritings(locale)), [locale])
  const root = useRef<HTMLDivElement>(null)

  useGsapContext(root, ({ gsap }) => {
    gsap.from('.wn-item', { opacity: 0, y: 18, duration: 0.55, stagger: 0.12, ease: 'power3.out', clearProps: 'all' })
    gsap.from('.wn-glow', { opacity: 0, scaleX: 0.2, duration: 0.9, ease: 'power2.out' })
  })

  return (
    <div ref={root} className="app-root">
      <SiteHeader locale={locale} />
      <main className="page">
        <header className="pt-[clamp(40px,9vw,96px)] pb-[clamp(28px,5vw,48px)] px-0">
          <p className="m-0 mb-[14px] text-accent [font:12px_var(--font-geist-mono)] tracking-[0.14em]">
            {fr ? 'CARNET' : 'FIELD NOTES'} · {String(list.length).padStart(2, '0')}
          </p>
          <h1 className="display">
            {fr
              ? 'Notes sur l’ingénierie, l’IA & les systèmes en production.'
              : 'Notes on engineering, AI & production systems.'}
          </h1>
        </header>
        <div
          className="wn-glow h-[1px] bg-[linear-gradient(90deg,transparent,var(--color-accent,#78beff),transparent)] [box-shadow:var(--glow-shadow)]"
          aria-hidden="true"
        />
        <ul className="m-0 p-0 list-none">
          {list.map((item) => (
            <li key={item.slug} className="wn-item [border-bottom:var(--hairline)]">
              <Link
                href={`${fr ? '/fr' : ''}/writings/${item.slug}`}
                className="group relative block py-[32px] pr-[48px] pl-0 text-inherit no-underline"
              >
                <span className="flex flex-wrap items-center gap-[8px] [font:12px_var(--font-geist-mono)] text-text-dim">
                  <time dateTime={item.published}>{formatDate(item.published, locale)}</time>
                  {item.modified !== item.published && (
                    <span>
                      · {fr ? 'Mis à jour le' : 'Updated'} {formatDate(item.modified, locale)}
                    </span>
                  )}
                  {(ARTICLE_TAGS[item.slug] ?? []).map((tag) => (
                    <span
                      key={tag}
                      className="py-[2px] px-[10px] border border-solid border-phosphor-outline rounded-[999px] text-accent"
                    >
                      {tag}
                    </span>
                  ))}
                </span>
                <h2 className="mt-[14px] mb-[8px] mx-0 text-text-primary [font:600_clamp(21px,3vw,30px)/1.2_var(--font-display)] tracking-[-0.02em] [transition:color_0.16s_ease] group-hover:text-accent">
                  {item.title}
                </h2>
                <span className="block max-w-[72ch] text-[15px] leading-[1.65]">{item.summary}</span>
                <span
                  className="absolute top-1/2 right-[8px] text-accent text-[22px] [transition:transform_0.24s_cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-[6px] group-focus-visible:translate-x-[6px] motion-reduce:transition-none motion-reduce:!transform-none"
                  aria-hidden="true"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
        <SiteFooter locale={locale} />
      </main>
      <SiteDock locale={locale} activeTab="notes" />
    </div>
  )
}
