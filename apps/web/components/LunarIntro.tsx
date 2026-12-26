'use client'

import { useEffect, useRef, useState } from 'react'
import { buildFillCells, clamp01, easeOutCubic, INTRO_TIMING } from '@/lib/introTimeline.mjs'

export interface LunarIntroProps {
  fast?: boolean
  onRevealed?: () => void
  onDone?: () => void
}

export default function LunarIntro({ fast = false, onRevealed, onDone }: LunarIntroProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [leaving, setLeaving] = useState(false)

  const onRevealedRef = useRef(onRevealed)
  onRevealedRef.current = onRevealed
  const onDoneRef = useRef(onDone)
  onDoneRef.current = onDone

  useEffect(() => {
    let raf = 0
    let fadeTimer = 0
    let doneTimer = 0
    let cancelled = false

    const leave = (holdMs: number) => {
      fadeTimer = window.setTimeout(() => {
        if (cancelled) return
        setLeaving(true)
        onRevealedRef.current?.()
        const ms = fast ? INTRO_TIMING.cachedFadeMs : INTRO_TIMING.fadeMs
        doneTimer = window.setTimeout(() => {
          if (cancelled) return
          onDoneRef.current?.()
        }, ms)
      }, holdMs)
    }

    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) {
      leave(0)
      return () => {
        cancelled = true
        clearTimeout(fadeTimer)
        clearTimeout(doneTimer)
      }
    }

    const cells = buildFillCells()
    const n = INTRO_TIMING.grid
    const size = Math.round(Math.min(220, Math.min(window.innerWidth, window.innerHeight) * 0.5))
    const dpr = Math.min(window.devicePixelRatio || 1, 2)
    canvas.width = Math.round(size * dpr)
    canvas.height = Math.round(size * dpr)
    canvas.style.width = `${size}px`
    canvas.style.height = `${size}px`
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

    const pad = 3
    const cell = (size - pad * 2) / n
    const fillMs = fast ? 420 : INTRO_TIMING.fillMs

    const draw = (progress: number) => {
      ctx.clearRect(0, 0, size, size)
      ctx.beginPath()
      ctx.arc(size / 2, size / 2, size / 2 - 1, 0, Math.PI * 2)
      ctx.strokeStyle = 'rgba(122, 140, 160, 0.55)'
      ctx.lineWidth = 1
      ctx.stroke()
      const g = cell * 0.62
      for (const c of cells) {
        if (c.at > progress) continue
        const age = clamp01((progress - c.at) / 0.12)
        ctx.globalAlpha = 0.35 + 0.65 * age
        ctx.fillStyle = c.icy ? '#9fd2ff' : '#fafafa'
        ctx.fillRect(pad + c.col * cell + (cell - g) / 2, pad + c.row * cell + (cell - g) / 2, g, g)
      }
      ctx.globalAlpha = 1
    }

    const start = performance.now()
    const step = (now: number) => {
      if (cancelled) return
      const p = clamp01((now - start) / fillMs)
      draw(easeOutCubic(p) * 0.4 + p * 0.6)
      if (p < 1) {
        raf = requestAnimationFrame(step)
      } else {
        draw(1)
        raf = 0
        leave(fast ? 0 : INTRO_TIMING.holdMs)
      }
    }
    raf = requestAnimationFrame(step)

    return () => {
      cancelled = true
      if (raf) cancelAnimationFrame(raf)
      clearTimeout(fadeTimer)
      clearTimeout(doneTimer)
    }
  }, [fast])

  return (
    <div
      ref={rootRef}
      className={`li fixed inset-0 z-[2147483001] grid place-items-center bg-bg [transition:opacity_var(--duration-fast)_var(--ease-out)] motion-reduce:transition-none ${
        leaving ? 'is-leaving opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      role="status"
      aria-live="polite"
      aria-label="Loading"
    >
      <canvas ref={canvasRef} className="li-canvas block" aria-hidden="true" />
    </div>
  )
}
