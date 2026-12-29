'use client'

import { useEffect, useRef } from 'react'
import { prefersReducedMotion } from '@/lib/motion'
import s from './AmbientBackground.module.css'

export default function AmbientBackground() {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el || prefersReducedMotion()) return
    if (window.matchMedia('(hover: none), (pointer: coarse)').matches) return

    let frame = 0
    let x = 0
    let y = 0

    const commit = () => {
      frame = 0
      el.style.setProperty('--bg-mx', `${x}px`)
      el.style.setProperty('--bg-my', `${y}px`)
      el.style.setProperty('--bg-spot-opacity', '1')
    }

    const onMove = (event: PointerEvent) => {
      if (event.pointerType !== 'mouse') return
      x = event.clientX
      y = event.clientY
      if (!frame) frame = window.requestAnimationFrame(commit)
    }

    const onLeave = () => {
      el.style.setProperty('--bg-spot-opacity', '0')
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    document.addEventListener('pointerleave', onLeave, { passive: true })
    window.addEventListener('blur', onLeave, { passive: true })

    return () => {
      if (frame) window.cancelAnimationFrame(frame)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
      window.removeEventListener('blur', onLeave)
    }
  }, [])

  return (
    <div ref={ref} className={s.backdrop} aria-hidden="true">
      <div className={s.aurora} />
      <div className={s.dots} />
      <div className={s.spotlightGrid} />
      <div className={s.spotlightGlow} />
    </div>
  )
}
