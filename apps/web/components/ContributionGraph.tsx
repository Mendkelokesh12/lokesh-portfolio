'use client'

import { useEffect, useMemo, useRef } from 'react'
import type { Locale } from '@portfolio/shared'

const STEP = 13
const utc = (date: string) => new Date(`${date}T00:00:00Z`)

const LEVEL_FILL = [
  'fill-[#ffffff12]',
  'fill-[#78beff4d]',
  'fill-[#78beff80]',
  'fill-[#78beffb3]',
  'fill-[#78beff]',
] as const

const LEVEL_BG = [
  'bg-[#ffffff12]',
  'bg-[#78beff4d]',
  'bg-[#78beff80]',
  'bg-[#78beffb3]',
  'bg-[#78beff]',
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

  // Show only the last 6 months (~26 weeks / 182 days) if a full-year fallback is returned.
  const recentDays = useMemo(() => (days.length > 190 ? days.slice(-182) : days), [days])

  // Columns are weeks starting on Sunday, as on the GitHub profile.
  const cells = useMemo(() => {
    const offset = recentDays.length ? utc(recentDays[0].date).getUTCDay() : 0
    return recentDays.map((day, i) => ({
      ...day,
      x: Math.floor((i + offset) / 7) * STEP,
      y: 16 + ((i + offset) % 7) * 12,
    }))
  }, [recentDays])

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
        {fr ? 'contributions sur les 6 derniers mois' : 'contributions in the last 6 months'}
      </p>
      <div
        ref={scroller}
        className="overflow-x-auto overscroll-x-contain"
        tabIndex={0}
        aria-label={fr ? 'Calendrier des contributions GitHub' : 'GitHub contribution calendar'}
      >
        <svg
          className="block w-full min-w-[340px] max-w-[540px] h-auto"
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
