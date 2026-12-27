'use client'

import Link from 'next/link'
import { type PointerEvent, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react'
import { getAllLocalizedProjects, PROJECT_CATEGORIES, type Locale, type WorkFilter } from '@portfolio/shared'
import { prefersReducedMotion } from '@/lib/motion'
import { mountReveals } from '@/lib/reveal'
import ProjectActionLinks from './ProjectActionLinks'
import ProjectPreview from './ProjectPreview'
import TechStackBadges from './TechStackBadges'
import styles from './ProjectCards.module.css'

type PendingFlip = {
  Flip: typeof import('gsap/Flip').Flip
  state: ReturnType<typeof import('gsap/Flip').Flip.getState>
}

/** Featured-first project grid, shared by Home and /work. */
export default function ProjectCards({
  locale,
  heading = 'h2',
  filter = 'all',
}: {
  locale: Locale
  heading?: 'h2' | 'h3'
  filter?: WorkFilter
}) {
  const projects = useMemo(() => getAllLocalizedProjects(locale), [locale])
  const base = locale === 'fr' ? '/fr' : ''
  const gridRef = useRef<HTMLDivElement>(null)
  const revealCleanupRef = useRef<() => void>(() => {})
  const flipStateRef = useRef<PendingFlip | null>(null)
  const [displayFilter, setDisplayFilter] = useState<WorkFilter>(filter)

  function matches(slug: string) {
    return displayFilter === 'all' || Boolean(PROJECT_CATEGORIES[slug]?.includes(displayFilter))
  }

  useEffect(() => {
    const cleanup = mountReveals(gridRef.current?.parentElement ?? null)
    revealCleanupRef.current = cleanup
    return () => {
      revealCleanupRef.current()
      revealCleanupRef.current = () => {}
    }
  }, [])

  // FLIP: record positions before React patches the DOM, animate after.
  useEffect(() => {
    if (filter === displayFilter) return
    let cancelled = false

    // Drop pending scroll reveals first: a filtered card can move into view while
    // its old trigger position keeps it hidden.
    revealCleanupRef.current()
    revealCleanupRef.current = () => {}

    if (!gridRef.current || prefersReducedMotion()) {
      setDisplayFilter(filter)
      return
    }

    void Promise.all([import('gsap'), import('gsap/Flip')]).then(([{ gsap }, { Flip }]) => {
      if (cancelled || !gridRef.current) return
      gsap.registerPlugin(Flip)
      const cards = gridRef.current.querySelectorAll('.pc')
      flipStateRef.current = { Flip, state: Flip.getState(cards) }
      setDisplayFilter(filter)
    })

    return () => {
      cancelled = true
    }
  }, [filter, displayFilter])

  useLayoutEffect(() => {
    const pending = flipStateRef.current
    if (!pending) return
    flipStateRef.current = null
    pending.Flip.from(pending.state, { duration: 0.45, ease: 'power2.inOut', absolute: true })
  }, [displayFilter])

  function tilt(e: PointerEvent<HTMLElement>) {
    if (e.pointerType !== 'mouse' || prefersReducedMotion()) return
    const el = e.currentTarget
    const r = el.getBoundingClientRect()
    el.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 4}deg`)
    el.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 4}deg`)
  }

  function untilt(e: PointerEvent<HTMLElement>) {
    const el = e.currentTarget
    el.style.removeProperty('--rx')
    el.style.removeProperty('--ry')
  }

  const Heading = heading

  return (
    <div
      ref={gridRef}
      data-reveal-stagger
      className={`${styles.grid} ${displayFilter !== 'all' ? `${styles.isFiltered} is-filtered` : ''}`}
    >
      {projects.map((p, i) => {
        const cardTitle = p.name.replace(/^[a-z0-9.-]+\.com\s*:\s*/i, '')
        const isCentered = displayFilter === 'all' && projects.length % 2 === 1 && i === projects.length - 1
        return (
          <article
            key={p.slug}
            style={matches(p.slug) ? undefined : { display: 'none' }}
            className={`pc glass ${styles.card} ${isCentered ? styles.isCentered : ''}`}
            data-flip-id={p.slug}
            onPointerMove={tilt}
            onPointerLeave={untilt}
          >
            <div className={styles.body}>
              <p className="mono m-0 mb-[12px]">
                {p.year} · {p.tags}
              </p>
              <Heading className={styles.title}>
                <Link href={`${base}/work/${p.slug}`} className={styles.link}>
                  {cardTitle}
                </Link>
              </Heading>
              <p className="mt-[12px] mb-[16px] mx-0 text-[14px] leading-[1.6]">{p.summary}</p>
              <TechStackBadges stack={p.techStack} compact />
              {(p.liveUrl || p.repoUrl) && (
                <div className="relative z-[1] w-fit mt-[16px]">
                  <ProjectActionLinks
                    liveUrl={p.liveUrl}
                    repoUrl={p.repoUrl}
                    projectName={cardTitle}
                    locale={locale}
                    variant="pill"
                  />
                </div>
              )}
            </div>
            <div className={styles.media}>
              <ProjectPreview slug={p.slug} />
            </div>
          </article>
        )
      })}
    </div>
  )
}
