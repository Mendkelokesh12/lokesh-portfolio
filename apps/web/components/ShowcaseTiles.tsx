'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { DOCK_META, type Contributions, type Locale } from '@portfolio/shared'
import ContributionGraph from '@/components/ContributionGraph'
import { apiFetch } from '@/lib/api'
import { prefersReducedMotion } from '@/lib/motion'
import s from './ShowcaseTiles.module.css'

const TAG =
  'inline-flex items-center gap-[8px] min-w-0 overflow-hidden font-geist-mono text-[11px] tracking-[0.01em] text-[rgb(var(--phosphor)/0.68)] whitespace-nowrap text-ellipsis'
const PROMPT =
  't-press flex items-center justify-start w-full min-w-0 min-h-[44px] px-[14px] border border-border-faint rounded-[12px] bg-surface-input font-public-sans text-[15px] font-medium tracking-[-0.01em] text-text-primary text-left cursor-pointer'
const CHIP =
  'min-h-[32px] px-[12px] [border:var(--hairline)] rounded-full bg-transparent text-text-muted text-[12px] cursor-pointer hover:border-phosphor-50 hover:text-text-primary'

export default function ShowcaseTiles({ locale }: { locale: Locale }) {
  const dock = DOCK_META[locale]
  const copy = useMemo(
    () =>
      locale === 'fr'
        ? { region: 'Aperçus en direct', askLabel: 'Essayer l’assistant du portfolio', try: 'Essayer' }
        : { region: 'Live previews', askLabel: 'Try the portfolio assistant', try: 'Try it' },
    [locale],
  )

  const rootRef = useRef<HTMLElement>(null)

  // Ask preview: types the real suggestions from the dock, one at a time. The
  // server-rendered frame is the first suggestion complete, so the poster frame
  // and reduced motion both read as a finished prompt.
  const indexRef = useRef(0)
  const [typed, setTyped] = useState<string>(() => DOCK_META[locale].suggestions[0])

  // Contribution graph. Client only, so the prerendered page never waits on GitHub.
  // The tile keeps its height while loading and is dropped on any failure.
  const [graph, setGraph] = useState<Contributions | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    let cancelled = false
    ;(async () => {
      try {
        const data = await apiFetch<Contributions | null>('/api/gh-contributions')
        if (cancelled) return
        if (data && Array.isArray(data.days)) setGraph(data)
        else setFailed(true)
      } catch {
        if (!cancelled) setFailed(true)
      }
    })()
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const list = DOCK_META[locale].suggestions
    indexRef.current = 0
    setTyped(list[0])

    if (prefersReducedMotion()) return

    let alive = true
    let visible = true
    let timer: ReturnType<typeof setTimeout> | null = null
    let observer: IntersectionObserver | null = null

    const sleep = (ms: number) =>
      new Promise<void>((resolve) => {
        timer = setTimeout(resolve, ms)
      })

    if (rootRef.current && 'IntersectionObserver' in window) {
      observer = new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting
      })
      observer.observe(rootRef.current)
    }

    const loop = async () => {
      await sleep(2200)
      while (alive) {
        while (alive && (!visible || document.hidden)) await sleep(400)
        if (!alive) return
        const current = list[indexRef.current]
        for (let i = current.length; i >= 0 && alive; i -= 2) {
          setTyped(current.slice(0, Math.max(i, 0)))
          await sleep(14)
        }
        indexRef.current = (indexRef.current + 1) % list.length
        const next = list[indexRef.current]
        for (let i = 1; i <= next.length && alive; i++) {
          setTyped(next.slice(0, i))
          await sleep(30)
        }
        await sleep(2400)
      }
    }

    void loop()

    return () => {
      alive = false
      if (timer) clearTimeout(timer)
      observer?.disconnect()
    }
  }, [locale])

  function openAsk(question?: string) {
    const q = question ?? dock.suggestions[indexRef.current]
    window.dispatchEvent(new CustomEvent('portfolio:ask', { detail: { question: q } }))
  }

  return (
    <section
      ref={rootRef}
      className={`grid w-full max-w-none m-0 p-0 grid-cols-[repeat(2,minmax(0,1fr))] gap-[16px] max-[767px]:grid-cols-[minmax(0,1fr)]${failed ? ' is-solo' : ''}`}
      aria-label={copy.region}
    >
      <div
        className={`${s.tile} ${s.ask} col-span-full cursor-pointer justify-start`}
        onClick={() => openAsk()}
      >
        <span className={TAG}>{dock.assistantLabel}</span>
        <button
          type="button"
          className={PROMPT}
          aria-label={copy.askLabel}
          onClick={(e) => {
            e.stopPropagation()
            openAsk()
          }}
        >
          <span className="min-w-0 overflow-hidden whitespace-nowrap text-ellipsis" aria-hidden="true">
            {typed}
          </span>
          <span className={s.caret} aria-hidden="true" />
          <span
            className="grid place-items-center flex-none w-[28px] h-[28px] ml-auto rounded-[7px] bg-accent text-bg"
            aria-hidden="true"
          >
            →
          </span>
        </button>
        <span className="flex flex-wrap gap-[8px]">
          {dock.suggestions.slice(0, 3).map((q) => (
            <button
              key={q}
              type="button"
              className={CHIP}
              onClick={(e) => {
                e.stopPropagation()
                openAsk(q)
              }}
            >
              {q}
            </button>
          ))}
        </span>
      </div>

      {!failed && (
        <div className={`${s.tile} col-span-full`} aria-busy={!graph}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <a
              className={`${TAG} self-start min-h-[24px] no-underline`}
              href="https://github.com/lokeshmoss"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span className={s.live} aria-hidden="true" />
              {locale === 'fr' ? 'GitHub Pro' : 'GitHub Pro'} · @lokeshmoss ↗
            </a>
            <a
              className={`${TAG} self-start min-h-[24px] no-underline`}
              href="https://github.com/Mendkelokesh12"
              target="_blank"
              rel="noopener noreferrer"
            >
              {locale === 'fr' ? 'GitHub Personnel' : 'GitHub Personal'} · @Mendkelokesh12 ↗
            </a>
          </div>
          {graph ? (
            <div className="t-reveal min-w-0">
              <ContributionGraph locale={locale} total={graph.total} days={graph.days} />
            </div>
          ) : (
            <span className="t-skel block h-[150px]" aria-hidden="true" />
          )}
        </div>
      )}
    </section>
  )
}
