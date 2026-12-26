'use client'

import Link from 'next/link'
import { useCallback, useEffect, useMemo, useRef, useState, type AnimationEvent, type MouseEvent } from 'react'
import {
  CASE_STUDIES,
  HOME_META,
  getArtworkPath,
  getMosaicCells,
  parseArtworkDims,
  type Locale,
  type MosaicCell,
} from '@portfolio/shared'
import ClientOnly from '@/components/ClientOnly'
import LunarIntro from '@/components/LunarIntro'
import ProjectActionLinks from '@/components/ProjectActionLinks'
import ProjectCards from '@/components/ProjectCards'
import ShowcaseTiles from '@/components/ShowcaseTiles'
import SiteDock from '@/components/SiteDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import OrbitalGlobe from '@/components/three/OrbitalGlobe'
import WritingsIndex from '@/components/WritingsIndex'
import {
  INTRO_STORAGE_KEY,
  INTRO_TIMING,
  REVEAL_SELECTORS,
  buildScrambleSchedule,
} from '@/lib/introTimeline.mjs'
import {
  bindPointerSpotlight,
  pauseSmoothScroll,
  prefersReducedMotion,
  resumeSmoothScroll,
  scrollToTarget,
} from '@/lib/motion'
import { mountReveals } from '@/lib/reveal'
import { morphTextScramble, playTextScramble } from '@/lib/textScramble'
import s from './HomeView.module.css'

type CaseStudy = (typeof CASE_STUDIES)[string]
const STUDY_LIST = Object.values(CASE_STUDIES)
const SECTION = `${s.section} py-[48px] [border-top:var(--hairline)] scroll-mt-[16px]`
const HEAD = `${s.head} flex flex-wrap justify-between items-center gap-[12px] mb-[24px]`
const HEAD_H2 = 'm-0 font-display text-[clamp(24px,3vw,32px)] tracking-[-0.02em]'

function clearIntroClass() {
  document.documentElement.classList.remove('lunar-intro')
}

function setDocumentScrollLock(locked: boolean) {
  if (typeof document === 'undefined') return
  document.documentElement.style.overflow = locked ? 'hidden' : ''
}

function readWorkSlugFromLocation(): string | null {
  if (typeof window === 'undefined') return null
  const slug = new URLSearchParams(window.location.search).get('work') || ''
  return slug && CASE_STUDIES[slug] ? slug : null
}

function replaceWorkQuery(slug: string | null) {
  const url = new URL(window.location.href)
  if (slug) url.searchParams.set('work', slug)
  else url.searchParams.delete('work')
  window.history.replaceState(window.history.state, '', `${url.pathname}${url.search}${url.hash}`)
}

export default function HomeView({ locale }: { locale: Locale }) {
  const base = locale === 'fr' ? '/fr' : ''
  const meta = HOME_META[locale]
  const gallery = useMemo(() => getMosaicCells(locale).filter((cell) => cell.artwork), [locale])

  const rootRef = useRef<HTMLDivElement>(null)
  const nameRef = useRef<HTMLSpanElement>(null)
  const copyRef = useRef<HTMLDivElement>(null)

  const [showIntro, setShowIntro] = useState(false)
  const [dockIntro, setDockIntro] = useState(false)

  const unlockIntroScrollRef = useRef<(() => void) | null>(null)
  const stopScrambleRef = useRef<(() => void) | null>(null)
  const stopNameMorphRef = useRef<(() => void) | null>(null)
  const nameMorphRafRef = useRef<number>(0)
  const introTimersRef = useRef<Array<ReturnType<typeof setTimeout>>>([])
  const introAnimationsRef = useRef<Animation[]>([])

  const [altMode, setAltMode] = useState(false)
  const displayName = altMode ? meta.altName : meta.designerName

  // Lightbox state + leave transitions
  const [activeWorkSlug, setActiveWorkSlug] = useState<string | null>(null)
  const [appearedStudy, setAppearedStudy] = useState(false)
  const [leavingStudy, setLeavingStudy] = useState<CaseStudy | null>(null)

  const [focusedTile, setFocusedTile] = useState<MosaicCell | null>(null)
  const [leavingTile, setLeavingTile] = useState<MosaicCell | null>(null)

  const modalTriggerRef = useRef<HTMLElement | null>(null)
  const wasModalOpenRef = useRef(false)

  const activeStudy = activeWorkSlug ? CASE_STUDIES[activeWorkSlug] ?? null : null
  const shownStudy = activeStudy ?? leavingStudy
  const studyIsLeaving = !activeStudy && Boolean(leavingStudy)

  const shownTile = focusedTile ?? leavingTile
  const tileIsLeaving = !focusedTile && Boolean(leavingTile)

  const modalOpen = Boolean(activeStudy || focusedTile)

  const activeStudyIndex = useMemo(() => {
    if (!shownStudy) return -1
    return STUDY_LIST.findIndex((item) => item.slug === shownStudy.slug)
  }, [shownStudy])

  const studyIndexLabel = useMemo(() => {
    if (activeStudyIndex < 0) return ''
    return `${String(activeStudyIndex + 1).padStart(2, '0')} / ${String(STUDY_LIST.length).padStart(2, '0')}`
  }, [activeStudyIndex])

  const prevStudy = useMemo(() => {
    if (activeStudyIndex < 0 || STUDY_LIST.length < 2) return null
    return STUDY_LIST[(activeStudyIndex - 1 + STUDY_LIST.length) % STUDY_LIST.length]
  }, [activeStudyIndex])

  const nextStudy = useMemo(() => {
    if (activeStudyIndex < 0 || STUDY_LIST.length < 2) return null
    return STUDY_LIST[(activeStudyIndex + 1) % STUDY_LIST.length]
  }, [activeStudyIndex])

  const lockIntroScroll = useCallback(() => {
    const docEl = document.documentElement
    const keepTop = () => window.scrollTo(0, 0)
    const blockTouch = (e: TouchEvent) => e.preventDefault()
    pauseSmoothScroll()
    docEl.style.overflow = 'hidden'
    keepTop()
    window.addEventListener('scroll', keepTop)
    window.addEventListener('touchmove', blockTouch, { passive: false })
    unlockIntroScrollRef.current = () => {
      unlockIntroScrollRef.current = null
      docEl.style.removeProperty('overflow')
      window.removeEventListener('scroll', keepTop)
      window.removeEventListener('touchmove', blockTouch)
      resumeSmoothScroll()
    }
  }, [])

  // Overlay starts fading: stagger the hero in underneath it.
  const onIntroRevealed = useCallback(() => {
    const root = rootRef.current
    if (root && typeof Element.prototype.animate === 'function') {
      REVEAL_SELECTORS.forEach((selector, idx) => {
        root.querySelectorAll<HTMLElement>(selector).forEach((target) => {
          introAnimationsRef.current.push(
            target.animate(
              [
                { opacity: 0, transform: 'translateY(12px)', filter: 'blur(6px)' },
                { opacity: 1, transform: 'none', filter: 'blur(0)' },
              ],
              {
                duration: INTRO_TIMING.revealDurationMs,
                delay: INTRO_TIMING.revealStartMs + idx * INTRO_TIMING.revealStaggerMs,
                easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
                fill: 'backwards',
              },
            ),
          )
        })
      })
    }
    const stage = root?.querySelector<HTMLElement>('.nh-stage')
    if (stage && typeof Element.prototype.animate === 'function') {
      introAnimationsRef.current.push(
        stage.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: 500,
          delay: INTRO_TIMING.revealStartMs,
          easing: 'cubic-bezier(0.23, 1, 0.32, 1)',
          fill: 'backwards',
        }),
      )
    }
    clearIntroClass()
    introTimersRef.current.push(
      setTimeout(() => {
        stopScrambleRef.current?.()
        stopNameMorphRef.current?.()
        stopScrambleRef.current = playTextScramble(
          rootRef.current,
          buildScrambleSchedule(INTRO_TIMING.scrambleOffsetMs, INTRO_TIMING.revealStaggerMs) as unknown as ReadonlyArray<
            readonly [string, number]
          >,
        )
      }, INTRO_TIMING.revealStartMs),
      setTimeout(() => {
        setDockIntro(false)
      }, INTRO_TIMING.revealStartMs + REVEAL_SELECTORS.length * INTRO_TIMING.revealStaggerMs),
    )
  }, [])

  const onIntroDone = useCallback(() => {
    setShowIntro(false)
    unlockIntroScrollRef.current?.()
  }, [])

  const openWork = useCallback(
    (slug: string) => {
      if (!activeStudy && !focusedTile) {
        modalTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      }
      setFocusedTile(null)
      setLeavingTile(null)
      setLeavingStudy(null)
      setAppearedStudy(false)
      setActiveWorkSlug(slug)
      replaceWorkQuery(slug)
    },
    [activeStudy, focusedTile],
  )

  const closeWork = useCallback(() => {
    if (activeStudy && !prefersReducedMotion()) {
      setLeavingStudy(activeStudy)
    } else {
      setLeavingStudy(null)
    }
    setActiveWorkSlug(null)
    replaceWorkQuery(null)
  }, [activeStudy])

  const openFocus = useCallback((cell: MosaicCell) => {
    modalTriggerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
    setLeavingTile(null)
    setFocusedTile(cell)
  }, [])

  const closeFocus = useCallback(() => {
    if (focusedTile && !prefersReducedMotion()) {
      setLeavingTile(focusedTile)
    } else {
      setLeavingTile(null)
    }
    setFocusedTile(null)
  }, [focusedTile])

  // Fallback timer to clear leaving overlays if animationend doesn't fire
  useEffect(() => {
    if (!studyIsLeaving) return
    const id = window.setTimeout(() => setLeavingStudy(null), 220)
    return () => clearTimeout(id)
  }, [studyIsLeaving])

  useEffect(() => {
    if (!tileIsLeaving) return
    const id = window.setTimeout(() => setLeavingTile(null), 220)
    return () => clearTimeout(id)
  }, [tileIsLeaving])

  function handleStudyAnimationEnd(e: AnimationEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget && studyIsLeaving) {
      setLeavingStudy(null)
    }
  }

  function handleTileAnimationEnd(e: AnimationEvent<HTMLDivElement>) {
    if (e.target === e.currentTarget && tileIsLeaving) {
      setLeavingTile(null)
    }
  }

  function toggleDisplayName() {
    const el = nameRef.current
    const fromText = displayName
    const nextAlt = !altMode
    const toText = nextAlt ? meta.altName : meta.designerName
    setAltMode(nextAlt)
    stopNameMorphRef.current?.()
    if (nameMorphRafRef.current) cancelAnimationFrame(nameMorphRafRef.current)
    nameMorphRafRef.current = requestAnimationFrame(() => {
      nameMorphRafRef.current = 0
      stopNameMorphRef.current = morphTextScramble(el, fromText, toText)
    })
  }

  function scrollToMosaic(e: MouseEvent<HTMLAnchorElement>) {
    e.preventDefault()
    scrollToTarget('#works')
  }

  // Initial deep link (?work=<slug>), popstate sync, and LunarIntro gate
  useEffect(() => {
    const initialSlug = readWorkSlugFromLocation()
    if (initialSlug) {
      setAppearedStudy(true)
      setActiveWorkSlug(initialSlug)
    }

    const onPopState = () => {
      const slug = readWorkSlugFromLocation()
      setAppearedStudy(false)
      setLeavingStudy(null)
      setActiveWorkSlug(slug)
    }
    window.addEventListener('popstate', onPopState)

    // The head script in app/[locale]/layout.tsx adds `lunar-intro` to <html> on a first visit,
    // so the SSR markup stays hidden until the overlay hands off. Client-only.
    const introPending = document.documentElement.classList.contains('lunar-intro')
    const hasInitialWorkQuery = Boolean(initialSlug)

    if (!introPending || hasInitialWorkQuery || prefersReducedMotion()) {
      clearIntroClass()
    } else {
      try {
        sessionStorage.setItem(INTRO_STORAGE_KEY, '1')
      } catch {
        // Storage blocked: the intro simply plays again next visit.
      }
      setDockIntro(true)
      setShowIntro(true)
      lockIntroScroll()
    }

    return () => {
      window.removeEventListener('popstate', onPopState)
      for (const id of introTimersRef.current) clearTimeout(id)
      introTimersRef.current.length = 0
      for (const anim of introAnimationsRef.current) anim.cancel()
      introAnimationsRef.current.length = 0
      stopScrambleRef.current?.()
      stopNameMorphRef.current?.()
      stopScrambleRef.current = null
      stopNameMorphRef.current = null
      if (nameMorphRafRef.current) {
        cancelAnimationFrame(nameMorphRafRef.current)
        nameMorphRafRef.current = 0
      }
      unlockIntroScrollRef.current?.()
      setDockIntro(false)
      clearIntroClass()
    }
  }, [lockIntroScroll])

  // Modal scroll lock, Lenis pause/resume, and focus management
  useEffect(() => {
    let focusRaf = 0
    if (modalOpen) {
      wasModalOpenRef.current = true
      pauseSmoothScroll()
      setDocumentScrollLock(true)
      focusRaf = requestAnimationFrame(() => {
        rootRef.current?.querySelector<HTMLButtonElement>('.nh-lb-close')?.focus()
      })
    } else if (wasModalOpenRef.current) {
      wasModalOpenRef.current = false
      setDocumentScrollLock(false)
      resumeSmoothScroll()
      focusRaf = requestAnimationFrame(() => {
        if (modalTriggerRef.current?.isConnected) modalTriggerRef.current.focus()
        modalTriggerRef.current = null
      })
    }
    return () => {
      if (focusRaf) cancelAnimationFrame(focusRaf)
    }
  }, [modalOpen])

  // Ensure document scroll lock and Lenis are restored on unmount
  useEffect(() => {
    return () => {
      setDocumentScrollLock(false)
      resumeSmoothScroll()
    }
  }, [])

  // Keyboard handling (Tab focus trap + Escape to close)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Tab' && (activeStudy || focusedTile)) {
        const dialog = rootRef.current?.querySelector<HTMLElement>('.nh-lb')
        const focusable = dialog ? [...dialog.querySelectorAll<HTMLElement>('a[href], button:not(:disabled)')] : []
        const first = focusable[0]
        const last = focusable[focusable.length - 1]
        if (!first || !last) {
          e.preventDefault()
          dialog?.focus()
        } else if (e.shiftKey && (document.activeElement === first || !dialog?.contains(document.activeElement))) {
          e.preventDefault()
          last.focus()
        } else if (!e.shiftKey && (document.activeElement === last || !dialog?.contains(document.activeElement))) {
          e.preventDefault()
          first.focus()
        }
        return
      }
      if (e.key === 'Escape') {
        if (focusedTile) closeFocus()
        if (activeStudy) closeWork()
      }
    }

    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [activeStudy, focusedTile, closeFocus, closeWork])

  // Scroll reveals, hero scroll depth, mosaic IntersectionObserver, pointer spotlight
  useEffect(() => {
    const root = rootRef.current
    if (!root || prefersReducedMotion()) return

    const cleanups: Array<() => void> = [mountReveals(root)]

    // 2. Subtle scroll depth perturbation on hero copy while hero is in viewport
    const heroEl = root.querySelector<HTMLElement>('.nh-hero')
    const copyEl = copyRef.current
    if (heroEl && copyEl) {
      let heroVisible = true
      let scrollRaf = 0
      const applyDepth = (y: number, op: number) => {
        if (y === 0 && op === 1) {
          copyEl.style.removeProperty('transform')
          copyEl.style.removeProperty('opacity')
        } else {
          copyEl.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0)`
          copyEl.style.opacity = op.toFixed(3)
        }
      }
      const updateScrollDepth = () => {
        scrollRaf = 0
        if (!heroVisible && window.scrollY > heroEl.offsetHeight) {
          applyDepth(-26, 0.35)
          return
        }
        const h = heroEl.offsetHeight || 1
        const p = Math.min(1, Math.max(0, window.scrollY / h))
        applyDepth(-26 * p, 1 - 0.65 * p)
      }
      const onScroll = () => {
        if (heroVisible && !scrollRaf) {
          scrollRaf = requestAnimationFrame(updateScrollDepth)
        }
      }
      window.addEventListener('scroll', onScroll, { passive: true })
      cleanups.push(() => {
        window.removeEventListener('scroll', onScroll)
        if (scrollRaf) cancelAnimationFrame(scrollRaf)
        copyEl.style.removeProperty('transform')
        copyEl.style.removeProperty('opacity')
      })
      if ('IntersectionObserver' in window) {
        const heroObs = new IntersectionObserver(
          ([entry]) => {
            heroVisible = entry.isIntersecting
            if (heroVisible) onScroll()
          },
          { threshold: 0 },
        )
        heroObs.observe(heroEl)
        cleanups.push(() => heroObs.disconnect())
      }
    }

    // 3. Below-the-fold mosaic staggered reveal via native IntersectionObserver
    const revealTimers: number[] = []
    if ('IntersectionObserver' in window) {
      const mosaicCells = Array.from(root.querySelectorAll<HTMLElement>('.nh-mosaic-cell'))
      const thresholdY = window.innerHeight * 0.98
      const pendingCells = new Set(mosaicCells.filter((cell) => cell.getBoundingClientRect().top > thresholdY))
      if (pendingCells.size) {
        const revealCell = (target: HTMLElement, batchIdx = 0) => {
          if (!pendingCells.has(target)) return
          pendingCells.delete(target)
          const delayMs = Math.min(batchIdx, 4) * 40
          target.style.transitionDelay = `${delayMs}ms`
          target.classList.remove('is-pending-reveal')
          target.classList.add('is-revealed')
          const clearId = window.setTimeout(() => {
            target.style.transitionDelay = ''
          }, delayMs + 650)
          revealTimers.push(clearId)
          revealObs.unobserve(target)
        }

        for (const cell of pendingCells) {
          cell.classList.add('is-pending-reveal')
        }
        const revealObs = new IntersectionObserver(
          (entries) => {
            let batchIdx = 0
            for (const entry of entries) {
              if (!entry.isIntersecting) continue
              revealCell(entry.target as HTMLElement, batchIdx)
              batchIdx += 1
            }
          },
          { rootMargin: '0px 0px 80px 0px', threshold: 0 },
        )
        for (const cell of pendingCells) {
          revealObs.observe(cell)
        }

        const onRevealScroll = () => {
          if (!pendingCells.size) {
            window.removeEventListener('scroll', onRevealScroll)
            return
          }
          const cutoff = window.innerHeight + 80
          let batchIdx = 0
          for (const cell of Array.from(pendingCells)) {
            if (cell.getBoundingClientRect().top <= cutoff) {
              revealCell(cell, batchIdx)
              batchIdx += 1
            }
          }
          if (!pendingCells.size) {
            window.removeEventListener('scroll', onRevealScroll)
          }
        }
        window.addEventListener('scroll', onRevealScroll, { passive: true })

        cleanups.push(() => {
          revealObs.disconnect()
          window.removeEventListener('scroll', onRevealScroll)
          for (const id of revealTimers) clearTimeout(id)
          for (const cell of mosaicCells) {
            cell.classList.remove('is-pending-reveal', 'is-revealed')
            cell.style.transitionDelay = ''
          }
        })
      }
    }

    // 4. Subtle phosphor cursor spotlight on project showcase cards
    cleanups.push(bindPointerSpotlight(root, '.nh-mosaic-cell > .image-card'))

    return () => {
      for (const fn of cleanups) fn()
    }
  }, [locale])

  return (
    <div ref={rootRef} className="overflow-x-clip">
      {showIntro && <LunarIntro onRevealed={onIntroRevealed} onDone={onIntroDone} />}
      <span className="sr-only" role="status" aria-live="polite" aria-atomic="false">
        {meta.designerName}, {meta.role}
      </span>

      <div className="contents" inert={modalOpen || undefined}>
        <SiteHeader locale={locale} />
      </div>

      <main className={`page${modalOpen ? ' is-receding' : ''}`}>
        <section
          className="nh-hero relative flex flex-col justify-center items-center min-h-[clamp(580px,calc(100svh-60px),820px)] py-[48px] text-center"
          inert={modalOpen || undefined}
        >
          <div className="nh-stage absolute top-0 bottom-0 left-[calc(50%-50vw)] w-[100vw] pointer-events-none" aria-hidden="true">
            <ClientOnly>
              <OrbitalGlobe />
            </ClientOnly>
          </div>
          <div
            ref={copyRef}
            className={`${s.copy} relative z-[2] flex flex-col items-center max-w-[640px] pointer-events-none [text-shadow:0_0_18px_var(--color-bg),0_0_6px_var(--color-bg)]`}
          >
            <p className="eyebrow nh-role nh-reveal">{meta.role}</p>
            <h1 className="m-0 font-[inherit]">
              <span
                ref={nameRef}
                className="nh-name nh-reveal block min-h-[1.04em] font-public-sans text-[clamp(44px,8vw,84px)] font-semibold leading-[1.04] tracking-[-0.04em] text-text-primary"
                onMouseEnter={toggleDisplayName}
              >
                {displayName}
              </span>
            </h1>
            <p className="nh-intro nh-reveal max-w-[46ch] mt-[20px] mb-0 mx-0 text-[17px] leading-[1.65] text-pretty">
              {meta.intro}
            </p>
            <div className="nh-actions nh-reveal flex flex-wrap justify-center gap-[12px] mt-[28px]">
              <a
                href="#works"
                className={`btn btn-primary ${s.cta} [text-shadow:none]`}
                data-magnetic
                onClick={scrollToMosaic}
              >
                {meta.bookCall}
              </a>
              <Link
                href={`${base}/audit`}
                className="btn bg-[rgba(11,11,11,0.7)] [text-shadow:none]"
                data-magnetic
              >
                <span aria-hidden="true">&lt;/&gt;</span> {meta.auditCta}
              </Link>
            </div>
            <p className="nh-availability nh-reveal mono mt-[20px] mb-0 mx-0 max-w-[40ch] text-[11px] tracking-[0.12em] uppercase">
              {meta.availability}
            </p>
          </div>
        </section>

        <section
          id="works"
          className={`${SECTION} nh-showcase`}
          inert={modalOpen || undefined}
          aria-labelledby="nh-works"
        >
          <div className={HEAD}>
            <h2 id="nh-works" className={HEAD_H2}>
              {locale === 'fr' ? 'Projets livrés' : 'Shipped work'}{' '}
              <span className="mono">
                {String(STUDY_LIST.length).padStart(2, '0')} {locale === 'fr' ? 'PROJETS' : 'PROJECTS'}
              </span>
            </h2>
            <Link
              href={`${base}/work`}
              className="inline-flex items-center min-h-[40px] text-[14px] underline-offset-[4px]"
            >
              {locale === 'fr' ? 'Toutes les études' : 'All case studies'}
            </Link>
          </div>
          <ProjectCards locale={locale} heading="h3" />
        </section>

        <section className={`${SECTION} nh-showcase`} inert={modalOpen || undefined} aria-labelledby="nh-live">
          <div className={HEAD}>
            <h2 id="nh-live" className={HEAD_H2}>
              {locale === 'fr' ? 'En direct' : 'Live right now'}
            </h2>
          </div>
          <ShowcaseTiles locale={locale} />
        </section>

        <section className={`${SECTION} nh-showcase`} inert={modalOpen || undefined} aria-labelledby="nh-notes">
          <div className={HEAD} data-reveal>
            <h2 id="nh-notes" className={HEAD_H2}>
              {locale === 'fr' ? 'Carnet de terrain' : 'Field notes'}
            </h2>
          </div>
          <WritingsIndex locale={locale} heading="h3" />
        </section>

        <section className={SECTION} inert={modalOpen || undefined} aria-labelledby="nh-art">
          <div className={HEAD}>
            <h2 id="nh-art" className={HEAD_H2}>
              {locale === 'fr' ? 'Visuels' : 'Artwork'}
            </h2>
          </div>
          <ul className={s.gallery} data-reveal>
            {gallery.map((cell) => {
              const dims = parseArtworkDims(cell.ratio)
              return (
                <li key={cell.id} className={`nh-mosaic-cell ${s.cell}`}>
                  <button
                    type="button"
                    className={`image-card ${s.card}`}
                    aria-label={
                      cell.workSlug
                        ? cell.labelName
                        : `${locale === 'fr' ? 'Agrandir' : 'Focus'}: ${cell.labelName}`
                    }
                    onClick={() => (cell.workSlug ? openWork(cell.workSlug) : openFocus(cell))}
                  >
                    <img
                      src={getArtworkPath(cell.artwork!, cell.ratio)}
                      alt={cell.labelName}
                      width={dims.w}
                      height={dims.h}
                      loading="lazy"
                      decoding="async"
                    />
                    <span className={s.caption}>{cell.labelName}</span>
                  </button>
                </li>
              )
            })}
          </ul>
        </section>

        <div className="contents" inert={modalOpen || undefined}>
          <SiteFooter locale={locale} />
        </div>

        {/* Case Study Lightbox Modal */}
        {shownStudy && (
          <div
            className={`nh-lb ${s.lb}${studyIsLeaving ? ` ${s.leaving}` : ''}${appearedStudy && !studyIsLeaving ? ` ${s.appeared}` : ''}`}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={shownStudy.name}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeWork()
            }}
            onAnimationEnd={handleStudyAnimationEnd}
          >
            <div className={s.lbCard}>
              <div className={s.lbHead}>
                <div>
                  <h2 className={s.lbTitle}>{shownStudy.name}</h2>
                  <div className={s.lbMeta}>
                    <span>{shownStudy.tags}</span>
                    <span aria-hidden="true">·</span>
                    <span>{shownStudy.year}</span>
                    <span aria-hidden="true">·</span>
                    <span>{studyIndexLabel}</span>
                  </div>
                </div>
                <div className={s.lbHeadActions}>
                  <Link
                    href={locale === 'fr' ? `/fr/work/${shownStudy.slug}` : `/work/${shownStudy.slug}`}
                    className={s.lbVisit}
                  >
                    <span>{locale === 'fr' ? 'Étude de cas' : 'Case study'}</span>
                  </Link>
                  <ProjectActionLinks
                    liveUrl={shownStudy.liveUrl}
                    repoUrl={shownStudy.repoUrl}
                    projectName={shownStudy.name}
                    locale={locale}
                    variant="pill"
                  />
                  <button
                    type="button"
                    className={`nh-lb-close ${s.lbClose}`}
                    aria-label={locale === 'fr' ? 'Fermer' : 'Close'}
                    onClick={closeWork}
                  >
                    ×
                  </button>
                </div>
              </div>

              <div className={s.lbPreview}>
                <img
                  src={getArtworkPath(shownStudy.artwork, '16 / 9')}
                  alt={shownStudy.name}
                  width={800}
                  height={450}
                  decoding="async"
                  className={s.lbMedia}
                />
              </div>

              <p className={s.lbSummary}>{shownStudy.summary}</p>

              <div className={s.lbCols}>
                <div className={s.lbCol}>
                  <h3>{locale === 'fr' ? 'Livrables' : 'Deliverables'}</h3>
                  <ul>
                    {shownStudy.deliverables.map((d) => (
                      <li key={d}>{d}</li>
                    ))}
                  </ul>
                </div>
                <div className={s.lbCol}>
                  <h3>{locale === 'fr' ? 'Points clés' : 'Highlights'}</h3>
                  <ul>
                    {shownStudy.highlights.map((h) => (
                      <li key={h}>{h}</li>
                    ))}
                  </ul>
                </div>
              </div>

              {prevStudy && nextStudy && (
                <div className={s.lbNav}>
                  <button type="button" className={s.lbNavBtn} onClick={() => openWork(prevStudy.slug)}>
                    <span className={s.lbNavDir}>← {locale === 'fr' ? 'Précédent' : 'Previous'}</span>
                    <span className={s.lbNavName}>{prevStudy.name}</span>
                  </button>
                  <button
                    type="button"
                    className={`${s.lbNavBtn} ${s.isNext}`}
                    onClick={() => openWork(nextStudy.slug)}
                  >
                    <span className={s.lbNavDir}>{locale === 'fr' ? 'Suivant' : 'Next'} →</span>
                    <span className={s.lbNavName}>{nextStudy.name}</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Focus Lightbox Modal */}
        {shownTile && (
          <div
            className={`nh-lb ${s.lb}${tileIsLeaving ? ` ${s.leaving}` : ''}`}
            data-lenis-prevent
            role="dialog"
            aria-modal="true"
            aria-label={shownTile.labelName}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeFocus()
            }}
            onAnimationEnd={handleTileAnimationEnd}
          >
            <figure className={s.lbFigure}>
              {shownTile.artwork && (
                <img
                  src={getArtworkPath(shownTile.artwork, shownTile.ratio)}
                  alt={shownTile.labelName}
                  width={parseArtworkDims(shownTile.ratio).w}
                  height={parseArtworkDims(shownTile.ratio).h}
                  decoding="async"
                  className={s.lbFocusMedia}
                />
              )}
              <figcaption className={s.lbLegend}>
                <span className={s.lbLegendTitle}>{shownTile.labelName}</span>
                <button
                  type="button"
                  className={`nh-lb-close ${s.lbClose}`}
                  aria-label="Close"
                  onClick={closeFocus}
                >
                  ×
                </button>
              </figcaption>
            </figure>
          </div>
        )}
      </main>

      <SiteDock locale={locale} activeTab="home" intro={dockIntro} />
    </div>
  )
}
