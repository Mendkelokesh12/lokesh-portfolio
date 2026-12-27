'use client'

import { useRef } from 'react'
import type { Locale } from '@portfolio/shared'
import { useGsapContext } from '@/hooks/useScrollReveal'

/** Recreation of the live mossmed-ai.com (HealthBook AI) home page banner and 5 portals. */
export default function MossMedPreview({ locale }: { locale: Locale }) {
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
          ? 'Aperçu de la page d’accueil de mossmed-ai.com (HealthBook AI)'
          : 'Preview of the mossmed-ai.com (HealthBook AI) home page'
      }
    >
      <div className="flex items-center gap-[6px] py-[10px] px-[14px] border-b border-solid border-border-glass bg-[#151515]">
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <span className="flex-1 max-w-[320px] mx-auto rounded-[6px] bg-[#ffffff0d] [font:11px/22px_var(--font-geist-mono,monospace)] text-center">
          mossmed-ai.com
        </span>
      </div>
      <div className="overflow-hidden" aria-hidden="true">
        <div className="sp-page pt-[14px] px-[clamp(12px,3vw,32px)] pb-[30px] bg-[linear-gradient(180deg,#14202f,#0d1016_60%,#0b0b0b)]">
          <div className="flex flex-wrap items-center justify-center gap-y-[6px] gap-x-[16px] text-[11px]">
            <b className="mr-auto max-[560px]:mr-0 text-text-primary tracking-[0.04em]">
              HEALTHBOOK AI
            </b>
            <span className="max-[560px]:hidden">Home</span>
            <span className="max-[560px]:hidden">About</span>
            <span className="max-[560px]:hidden">Services</span>
            <span className="max-[560px]:hidden">Contact</span>
          </div>
          <div className="pt-[clamp(28px,5vw,56px)] pb-[28px] px-0 text-center">
            <p className="m-0 text-text-primary [font:600_clamp(20px,3.4vw,36px)/1.15_var(--font-display,sans-serif)] tracking-[-0.02em]">
              Smart Digital Healthcare, Unified Across Every Portal
            </p>
            <p className="mt-[10px] mb-[18px] mx-0 text-[12px]">
              AI-Assisted Care · Multi-Role Hospital Operations · Video Consultations &amp; Digital Records
            </p>
            <p className="flex flex-wrap justify-center gap-[8px] m-0 text-[12px]">
              <span className="py-[7px] px-[14px] border border-solid border-transparent rounded-[8px] bg-accent text-[#07121f] font-semibold">
                Patient Portal
              </span>
              <span className="py-[7px] px-[14px] border border-solid border-[#ffffff24] rounded-[8px] text-text-primary">
                Doctor &amp; Hospital Portals
              </span>
            </p>
          </div>
          <div className="grid grid-cols-5 max-[700px]:grid-cols-2 gap-[8px] max-w-[780px] mx-auto">
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">Patient Portal</b>Zoom &amp; Records
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">Doctor Portal</b>QR &amp; Rx
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">Hospital Portal</b>12+ Staff Roles
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">Pharmacy Portal</b>PMS &amp; Orders
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px] max-[700px]:col-span-2">
              <b className="block text-text-primary text-[12.5px]">Laboratory Portal</b>Diagnostics
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
