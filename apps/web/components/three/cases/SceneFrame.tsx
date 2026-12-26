'use client'

import { useRef } from 'react'
import { useThreeScene, type SceneContext, type SceneLabel, type SceneSetup } from '@/hooks/useThreeScene'

export interface SceneFrameProps {
  description: string
  labels: SceneLabel[]
  build: (ctx: SceneContext) => SceneSetup
}

/** Shared host for the case-study visualizers: canvas, projected labels, text fallback. */
export default function SceneFrame({ description, labels, build }: SceneFrameProps) {
  const host = useRef<HTMLDivElement>(null)
  const layer = useRef<HTMLDivElement>(null)
  const { failed } = useThreeScene(host, layer, labels, build)

  return (
    <div
      ref={host}
      className="sf relative h-full w-full touch-pan-y overflow-hidden [&_canvas]:block [&_canvas]:h-full [&_canvas]:w-full"
      role="img"
      aria-label={description}
    >
      <div ref={layer} className="sf-labels pointer-events-none absolute inset-0" aria-hidden="true">
        {labels.map((label) => (
          <span
            key={label.text}
            className={[
              'sf-label absolute top-0 left-0 rounded-[6px] border border-solid bg-[rgb(11_11_11/0.82)] px-2 py-[2px] font-geist-mono text-[11px] leading-[1.5] font-normal whitespace-nowrap opacity-0 max-[480px]:px-[5px] max-[480px]:py-px max-[480px]:text-[9.5px]',
              label.tone === 'strong' ? 'is-strong border-accent shadow-(--glow-shadow)' : 'border-border-glass',
              label.tone === 'success' ? 'is-success text-status-success' : 'text-text-primary',
            ].join(' ')}
          >
            {label.text}
          </span>
        ))}
      </div>
      {failed && (
        <p className="sf-fallback absolute inset-0 m-0 grid place-items-center p-6 text-center font-geist-mono text-[12px] leading-[1.7] font-normal">
          {description}
        </p>
      )}
    </div>
  )
}
