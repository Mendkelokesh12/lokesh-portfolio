'use client'

import { useEffect, useMemo, useRef } from 'react'
import type { Locale } from '@portfolio/shared'

const STEP = 13
const utc = (date: string) => new Date(`${date}T00:00:00Z`)

const LEVEL_FILL = [
  'fill-[var(--color-border-glass)]',
  'fill-[rgb(var(--phosphor)/0.3)]',
  'fill-[rgb(var(--phosphor)/0.5)]',
  'fill-[rgb(var(--phosphor)/0.75)]',
  'fill-[rgb(var(--phosphor))]',
] as const

const LEVEL_BG = [
  'bg-[var(--color-border-glass)]',
  'bg-[rgb(var(--phosphor)/0.3)]',
  'bg-[rgb(var(--phosphor)/0.5)]',
  'bg-[rgb(var(--phosphor)/0.75)]',
  'bg-[rgb(var(--phosphor))]',
] as const

export default function ContributionGraph({
  locale,
  total,
  days,
}: {
  locale: Locale
  total: number
  days: Array<{ date: string; level: number }>
}) {
  const fr = locale === 'fr'

  // Columns are weeks starting on Sunday, as on the GitHub profile.
  const cells = useMemo(() => {
    const offset = days.length ? utc(days[0].date).getUTCDay() : 0
    return days.map((day, i) => ({
      ...day,
      x: Math.floor((i + offset) / 7) * STEP,
      y: 16 + ((i + offset) % 7) * 12,
    }))
  }, [days])

  const width = (cells.at(-1)?.x ?? 0) + STEP

  const months = useMemo(
    () =>
      cells
        .filter((c) => utc(c.date).getUTCDate() === 1 && c.x < width - 2 * STEP)
        .map((c) => ({
          x: c.x,
          label: utc(c.date).toLocaleDateString(fr ? 'fr-FR' : 'en-GB', {
            month: 'short',
            timeZone: 'UTC',
          }),
        })),
    [cells, fr, width],
  )

  // On narrow screens start at the most recent weeks.
  const scroller = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (scroller.current) scroller.current.scrollLeft = scroller.current.scrollWidth
  }, [])

  return (
    <div className="min-w-0">
      <p className="m-0 mb-[12px] text-text-primary text-[15px] font-medium">
        {total.toLocaleString(fr ? 'fr-FR' : 'en-GB')}{' '}
        {fr ? 'contributions sur l’année écoulée' : 'contributions in the last year'}
      </p>
      <div
        ref={scroller}
        className="overflow-x-auto overscroll-x-contain"
        tabIndex={0}
        aria-label={fr ? 'Calendrier des contributions GitHub' : 'GitHub contribution calendar'}
      >
        <svg
          className="block w-full min-w-[620px] h-auto"
          viewBox={`0 0 ${width} 100`}
          width={width}
          height={100}
          aria-hidden="true"
        >
          {months.map((m) => (
            <text key={m.x} x={m.x} y={9} className="fill-text-dim [font:9px_var(--font-geist-mono)]">
              {m.label}
            </text>
          ))}
          {cells.map((c) => (
            <rect
              key={c.date}
              x={c.x}
              y={c.y}
              width={10}
              height={10}
              rx={2}
              className={LEVEL_FILL[c.level] ?? LEVEL_FILL[0]}
            />
          ))}
        </svg>
      </div>
      <p
        className="m-0 mt-[8px] flex items-center justify-end gap-[4px] [font:11px_var(--font-geist-mono)] text-text-dim"
        aria-hidden="true"
      >
        {fr ? 'Moins' : 'Less'}
        {LEVEL_BG.map((bg, n) => (
          <i key={n} className={`w-[10px] h-[10px] rounded-[2px] ${bg}`} />
        ))}
        {fr ? 'Plus' : 'More'}
      </p>
    </div>
  )
}
