'use client'

import { useRef } from 'react'
import type { Locale } from '@portfolio/shared'
import { useGsapContext } from '@/hooks/useScrollReveal'

/** Preview banner for the Dermatological-Detection-AI Flask + VGG19 classifier prototype. */
export default function DermAiPreview({ locale }: { locale: Locale }) {
  const root = useRef<HTMLDivElement>(null)

  useGsapContext(root, ({ gsap }, el) => {
    gsap.fromTo(
      '.sp-page',
      { y: 14 },
      {
        y: -14,
        ease: 'none',
        scrollTrigger: { trigger: el, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    )
  })

  return (
    <div
      ref={root}
      className="overflow-hidden"
      role="img"
      aria-label={
        locale === 'fr'
          ? 'Aperçu du prototype web Dermatological-Detection-AI (Flask et VGG19)'
          : 'Preview of the Dermatological-Detection-AI Flask and VGG19 web prototype'
      }
    >
      <div className="flex items-center gap-[6px] py-[10px] px-[14px] border-b border-solid border-border-glass bg-[#151515]">
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <span className="flex-1 max-w-[320px] mx-auto rounded-[6px] bg-[#ffffff0d] [font:11px/22px_var(--font-geist-mono,monospace)] text-center">
          flask /upload · vgg19.h5
        </span>
      </div>
      <div className="overflow-hidden" aria-hidden="true">
        <div className="sp-page pt-[14px] px-[clamp(12px,3vw,32px)] pb-[30px] bg-[linear-gradient(180deg,#112620,#0c1513_60%,#0b0b0b)]">
          <div className="flex flex-wrap items-center justify-center gap-y-[6px] gap-x-[16px] text-[11px]">
            <b className="mr-auto max-[560px]:mr-0 text-text-primary tracking-[0.04em]">
              DERMATOLOGICAL-DETECTION-AI
            </b>
            <span className="max-[560px]:hidden">Upload</span>
            <span className="max-[560px]:hidden">9 Categories</span>
            <span className="max-[560px]:hidden">Skin Health Info</span>
          </div>
          <div className="pt-[clamp(28px,5vw,56px)] pb-[28px] px-0 text-center">
            <p className="m-0 text-text-primary [font:600_clamp(20px,3.4vw,34px)/1.15_var(--font-display,sans-serif)] tracking-[-0.02em]">
              AI-Assisted Skin-Image Classification Prototype
            </p>
            <p className="mt-[10px] mb-[18px] mx-0 text-[12px]">
              TensorFlow / Keras VGG19 · 256×256 Pillow &amp; NumPy Preprocessing · 9-Class Softmax · Educational Prototype
            </p>
            <p className="flex flex-wrap justify-center gap-[8px] m-0 text-[12px]">
              <span className="py-[7px] px-[14px] border border-solid border-transparent rounded-[8px] bg-[#34d399] text-[#051b14] font-semibold">
                Upload Skin Image (/upload)
              </span>
              <span className="py-[7px] px-[14px] border border-solid border-[#ffffff24] rounded-[8px] text-text-primary">
                Not a Medical Diagnosis
              </span>
            </p>
          </div>
          <div className="grid grid-cols-4 max-[640px]:grid-cols-2 gap-[8px] max-w-[760px] mx-auto">
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">VGG19 Backbone</b>ImageNet Frozen
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">9 Skin Categories</b>Softmax Top-1
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">256×256 Pipeline</b>Pillow + NumPy
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">Flask + Bootstrap</b>Educational UI
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
