'use client'

import Link from 'next/link'
import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  formatDate as formatIso,
  getArtworkPath,
  getWritings,
  type Locale,
  readingMinutes,
} from '@portfolio/shared'
import ClientOnly from '@/components/ClientOnly'
import SiteDock from '@/components/SiteDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import RequestPipeline3D from '@/components/three/cases/RequestPipeline3D'
import { loadGsap, useGsapContext, useScrollReveal } from '@/hooks/useScrollReveal'
import { scrollToTarget } from '@/lib/motion'

interface TextSegment {
  text: string
  url?: string
}

/** Splits paragraph text so matching link phrases render inline without extra block spacing. */
function splitParagraphLinks(text: string, links?: { text: string; url: string }[]): TextSegment[] {
  if (!links || links.length === 0) return [{ text }]
  let segments: TextSegment[] = [{ text }]
  for (const link of links) {
    const next: TextSegment[] = []
    for (const seg of segments) {
      if (seg.url) {
        next.push(seg)
        continue
      }
      const idx = seg.text.indexOf(link.text)
      if (idx === -1) {
        next.push(seg)
        continue
      }
      if (idx > 0) next.push({ text: seg.text.slice(0, idx) })
      next.push({ text: link.text, url: link.url })
      const tail = seg.text.slice(idx + link.text.length)
      if (tail) next.push({ text: tail })
    }
    segments = next
  }
  return segments
}

const INLINE_LINK_CLS = 'text-accent underline-offset-[3px]'
const P_CLS = 'm-0 mb-[18px] text-[17px] leading-[1.75]'
const H2_CLS = 'mt-[48px] mb-[16px] text-[22px] text-text-primary scroll-mt-[24px]'

export default function WritingView({ locale, slug }: { locale: Locale; slug: string }) {
  const writings = useMemo(() => getWritings(locale), [locale])
  const article = writings[slug] || writings['words-about-ai']
  const isShipping = article.slug === 'portfolio-update'
  const noteNumber = String(Object.keys(writings).indexOf(article.slug) + 1).padStart(2, '0')

  const toc = useMemo(
    () => [
      ...article.sections.map((sec) => ({ id: sec.id, label: sec.label })),
      ...(article.references?.length ? [{ id: 'wra-refs-heading', label: 'Sources' }] : []),
    ],
    [article],
  )

  const [activeSection, setActiveSection] = useState(article.sections[0]?.id || '')
  const rootRef = useRef<HTMLDivElement>(null)
  const listRef = useRef<HTMLUListElement>(null)
  const barRef = useRef<HTMLSpanElement>(null)

  const formatDate = (iso: string) => formatIso(iso, locale)

  const jumpToSection = (id: string) => {
    setActiveSection(id)
    scrollToTarget(`#${id}`, { offset: -48 })
  }

  /** Slides the bar to the active entry using transforms only. */
  const moveBar = useCallback(() => {
    const link = listRef.current?.querySelector<HTMLElement>('.is-active')
    if (!link || !barRef.current) return
    barRef.current.style.transform = `translateY(${link.offsetTop}px) scaleY(${link.offsetHeight / 100})`
  }, [])

  useEffect(() => {
    moveBar()
  }, [activeSection, moveBar])

  // Scroll-spy. It only updates state, so it also runs when motion is reduced.
  useEffect(() => {
    let kill = () => {}
    let disposed = false
    moveBar()
    void loadGsap().then(({ ScrollTrigger }) => {
      if (disposed || !rootRef.current) return
      const update = () => {
        const ids = toc.map((item) => item.id)
        let current = ids[0]
        for (const id of ids) {
          const el = document.getElementById(id)
          if (el && el.getBoundingClientRect().top <= 160) current = id
        }
        // The last heading may never reach the offset on tall screens.
        if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
          current = ids[ids.length - 1]
        }
        if (current) setActiveSection(current)
      }
      const trigger = ScrollTrigger.create({ start: 0, end: 'max', onUpdate: update, onRefresh: update })
      update()
      moveBar()
      kill = () => trigger.kill()
    })
    return () => {
      disposed = true
      kill()
    }
  }, [toc, moveBar])

  useScrollReveal(rootRef, [locale, slug])
  useGsapContext(
    rootRef,
    ({ gsap }) => {
      gsap.from('.wra-eyebrow, .wra-title, .wra-date', {
        y: 12,
        duration: 0.5,
        stagger: 0.06,
        ease: 'power3.out',
        clearProps: 'transform',
      })
    },
    [locale, slug],
  )

  const isFr = locale === 'fr'

  return (
    <div ref={rootRef} className="app-root">
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="false">
        {article.title}, Lokesh Mendake
      </span>

      <SiteHeader locale={locale} />
      <main className="page">
        <div className="grid grid-cols-[220px_minmax(0,700px)] justify-between gap-[48px] pt-[clamp(32px,7vw,80px)] max-[960px]:grid-cols-[minmax(0,700px)] max-[960px]:justify-center">
          <nav
            className="sticky top-[40px] max-h-[calc(100dvh-160px)] self-start overflow-y-auto max-[960px]:hidden"
            aria-label={isFr ? 'Sommaire' : 'Table of contents'}
          >
            <p className="m-0 mb-[12px] font-geist-mono text-[11px] tracking-[0.12em] text-text-dim">
              {isFr ? 'SUR CETTE PAGE' : 'ON THIS PAGE'}
            </p>
            <div className="relative border-l-2 border-solid border-border-glass">
              <span
                ref={barRef}
                className="absolute top-0 -left-[2px] h-[100px] w-[2px] origin-top scale-y-0 bg-accent [box-shadow:var(--glow-shadow)] [transition:transform_0.32s_cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
                aria-hidden="true"
              />
              <ul ref={listRef} className="m-0 list-none p-0">
                {toc.map((item) => {
                  const isActive = activeSection === item.id
                  return (
                    <li key={item.id}>
                      <a
                        href={`#${item.id}`}
                        className={`block px-[14px] py-[7px] text-[13px] no-underline [transition:color_0.16s_ease] ${
                          isActive ? 'is-active text-accent' : 'text-text-muted'
                        }`}
                        aria-current={isActive ? 'location' : undefined}
                        onClick={(e) => {
                          e.preventDefault()
                          jumpToSection(item.id)
                        }}
                      >
                        {item.label}
                      </a>
                    </li>
                  )
                })}
              </ul>
            </div>
          </nav>

          <article className="min-w-0">
            <p className="wra-eyebrow m-0 mb-[12px] font-geist-mono text-[12px] tracking-[0.14em] text-accent">
              {isFr ? 'NOTE' : 'FIELD NOTE'} · {noteNumber}
            </p>
            <h1 className="wra-title m-0 font-display text-[clamp(32px,5vw,52px)] leading-[1.08] tracking-[-0.03em] text-text-primary [overflow-wrap:anywhere]">
              {article.title}
            </h1>
            <div className="wra-date mt-[16px] mb-[32px] font-geist-mono text-[12px] text-text-muted">
              <time dateTime={article.published}>{formatDate(article.published)}</time>
              {article.modified !== article.published && (
                <>
                  <span aria-hidden="true"> · </span>
                  {isFr ? 'Mis à jour le' : 'Updated'}{' '}
                  <time dateTime={article.modified}>{formatDate(article.modified)}</time>
                </>
              )}
              <span aria-hidden="true"> · </span>
              {readingMinutes(article)} min {isFr ? 'de lecture' : 'read'}
            </div>

            {isShipping && (
              <div className="mb-[32px] h-[210px] overflow-hidden rounded-card border border-solid border-border-glass bg-[#0e0e0e]">
                <ClientOnly>
                  <RequestPipeline3D locale={locale} />
                </ClientOnly>
              </div>
            )}

            {article.summary && (
              <p className="m-0 mb-[32px] rounded-card [border:var(--hairline)] bg-surface-card px-[24px] py-[20px] leading-[1.65] text-text-secondary">
                {article.summary}
              </p>
            )}

            {article.intro.map((p, idx) => (
              <p key={`intro-${idx}`} className={P_CLS}>
                {p}
              </p>
            ))}

            {article.sections.map((sec) => (
              <Fragment key={sec.id}>
                <h2 id={sec.id} className={H2_CLS}>
                  {sec.heading}
                </h2>

                {sec.paragraphs.map((p, pIdx) => (
                  <p key={`${sec.id}-p-${pIdx}`} className={P_CLS}>
                    {splitParagraphLinks(p, sec.inlineLinks).map((seg, sIdx) =>
                      seg.url ? (
                        <Link key={sIdx} href={seg.url} className={INLINE_LINK_CLS}>
                          {seg.text}
                        </Link>
                      ) : (
                        <Fragment key={sIdx}>{seg.text}</Fragment>
                      ),
                    )}
                  </p>
                ))}

                {sec.id === 'input-validation' && (
                  <aside
                    className="my-[28px] rounded-card border border-solid border-phosphor-30 bg-surface-card p-[20px] font-geist-mono [box-shadow:var(--glow-shadow)] backdrop-blur-[10px]"
                    data-reveal=""
                  >
                    <p className="m-0 mb-[8px] text-[11px] tracking-[0.12em]">
                      {isFr ? 'LIMITES DE DÉBIT & SEUILS D’API' : 'RATE LIMITING & API THRESHOLDS'}
                    </p>
                    <p className="m-0 text-[14px] leading-[1.8] text-text-primary">
                      max <b className="font-medium text-accent">10 messages</b> ·{' '}
                      <b className="font-medium text-accent">{isFr ? '1 500 caractères' : '1,500 chars'}</b> ·{' '}
                      <b className="font-medium text-accent">10 req/min/IP</b> ·{' '}
                      <b className="font-medium text-accent">400/429</b>{' '}
                      {isFr ? 'avant l’API Gemini' : 'before Gemini API'}
                    </p>
                  </aside>
                )}

                {sec.id === 'live-institutional-systems' && (
                  <ul
                    className="my-[28px] grid list-none grid-cols-[repeat(3,minmax(0,1fr))] overflow-hidden rounded-[12px] border border-solid border-phosphor-outline bg-[#78beff0a] p-0 max-[520px]:grid-cols-[minmax(0,1fr)]"
                    data-reveal=""
                  >
                    <li className="px-[16px] py-[12px] text-[14px] text-text-primary">
                      <span className="block font-geist-mono text-[11px] text-text-dim">HTTPS</span>
                      Let’s Encrypt
                    </li>
                    <li className="border-l border-solid border-phosphor-outline px-[16px] py-[12px] text-[14px] text-text-primary max-[520px]:border-t max-[520px]:border-l-0">
                      <span className="block font-geist-mono text-[11px] text-text-dim">
                        {isFr ? 'Exécution' : 'Runtime'}
                      </span>
                      Docker Compose
                    </li>
                    <li className="border-l border-solid border-phosphor-outline px-[16px] py-[12px] text-[14px] text-text-primary max-[520px]:border-t max-[520px]:border-l-0">
                      <span className="block font-geist-mono text-[11px] text-text-dim">CI/CD</span>
                      GitHub Actions
                    </li>
                  </ul>
                )}

                {sec.linkLine && (
                  <p className={P_CLS}>
                    {sec.linkLine.prefix}{' '}
                    <a href={sec.linkLine.href} className={INLINE_LINK_CLS}>
                      {sec.linkLine.label}
                    </a>
                  </p>
                )}

                {sec.quote && (
                  <aside className="my-[32px] border-l-2 border-solid border-accent pl-[20px] text-[20px] leading-[1.5] text-text-primary">
                    {sec.quote.lines.map((ql, qIdx) => (
                      <p key={qIdx}>{ql}</p>
                    ))}
                    <footer className="mt-[8px] text-[13px] text-text-muted">{sec.quote.author}</footer>
                  </aside>
                )}

                {sec.media && (
                  <figure className="my-[32px]" data-reveal="">
                    <img
                      className="block aspect-[16/9] h-auto w-full rounded-card [border:var(--hairline)] object-cover"
                      src={getArtworkPath(
                        { variant: sec.media.variant, accent: sec.media.accent, title: sec.media.caption },
                        '16 / 9',
                      )}
                      alt={sec.media.caption}
                      width={800}
                      height={450}
                      loading="lazy"
                      decoding="async"
                    />
                  </figure>
                )}

                {(sec.afterParagraphs || []).map((p, aIdx) => (
                  <p key={`${sec.id}-after-${aIdx}`} className={P_CLS}>
                    {p}
                  </p>
                ))}
              </Fragment>
            ))}

            {article.references && article.references.length > 0 && (
              <section aria-labelledby="wra-refs-heading">
                <h2 id="wra-refs-heading" className={H2_CLS}>
                  Sources
                </h2>
                <ul className="pl-[18px] leading-[1.9]">
                  {article.references.map((ref) => (
                    <li key={ref.url}>
                      <a
                        href={ref.url}
                        className={INLINE_LINK_CLS}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        {ref.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </section>
            )}

            <nav
              className="mt-[48px] grid gap-[12px]"
              aria-label={isFr ? 'Navigation entre les articles' : 'Article navigation'}
            >
              {article.prev && (
                <Link
                  href={`${isFr ? '/fr' : ''}/writings/${article.prev.slug}`}
                  className="flex flex-col gap-[6px] rounded-card border border-solid border-phosphor-outline bg-surface-card p-[20px] no-underline hover:border-accent"
                  data-reveal=""
                >
                  <span className="font-geist-mono text-[12px] text-accent">
                    ← {isFr ? 'Précédent' : 'Previous'}
                  </span>
                  <span className="text-[17px] font-semibold text-text-primary">
                    {article.prev.title}
                  </span>
                </Link>
              )}
              {article.next && (
                <Link
                  href={`${isFr ? '/fr' : ''}/writings/${article.next.slug}`}
                  className="flex flex-col gap-[6px] rounded-card border border-solid border-phosphor-outline bg-surface-card p-[20px] no-underline hover:border-accent"
                  data-reveal=""
                >
                  <span className="font-geist-mono text-[12px] text-accent">
                    {isFr ? 'Suivant' : 'Next'} →
                  </span>
                  <span className="text-[17px] font-semibold text-text-primary">
                    {article.next.title}
                  </span>
                </Link>
              )}
            </nav>
          </article>
        </div>
        <SiteFooter locale={locale} />
      </main>

      <SiteDock locale={locale} activeTab="none" />
    </div>
  )
}
