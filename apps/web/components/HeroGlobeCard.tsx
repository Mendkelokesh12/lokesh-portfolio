'use client'

import { useEffect, useState } from 'react'
import ClientOnly from '@/components/ClientOnly'
import OrbitalGlobe from '@/components/three/OrbitalGlobe'

const NAGPUR_COORDS = '21.1458° N, 79.0882° E'

function formatIst(date: Date): string {
  return new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(date)
}

export default function HeroGlobeCard() {
  const [istTime, setIstTime] = useState('--:--:--')

  useEffect(() => {
    const tick = () => setIstTime(formatIst(new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])

  return (
    <div
      className="nh-stage relative flex flex-col justify-end min-h-[380px] max-[900px]:min-h-[340px] rounded-[20px] border border-solid border-border-glass-strong bg-surface/85 backdrop-blur-[12px] overflow-hidden shadow-[0_24px_60px_var(--color-shadow-light),inset_0_1px_0_var(--color-border-glass)]"
      aria-label="Interactive 3D globe highlighting Nagpur, India"
    >
      <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
        <ClientOnly>
          <OrbitalGlobe />
        </ClientOnly>
      </div>
      <div
        className="relative z-[2] flex items-center justify-between gap-2 px-5 py-4 [font:400_11px_var(--font-geist-mono)] tracking-[0.06em] uppercase text-text-dim pointer-events-none"
        aria-live="off"
      >
        <span className="inline-flex items-center gap-2 whitespace-nowrap">
          <span
            className="w-[6px] h-[6px] rounded-full bg-accent shadow-[0_0_8px_var(--color-accent)]"
            aria-hidden="true"
          />
          {NAGPUR_COORDS}
        </span>
        <span className="whitespace-nowrap tabular-nums">IST {istTime}</span>
      </div>
    </div>
  )
}
