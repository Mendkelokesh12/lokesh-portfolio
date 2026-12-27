'use client'

import { useRef } from 'react'
import type { Locale } from '@portfolio/shared'
import { useGsapContext } from '@/hooks/useScrollReveal'

/** Recreation of the live moss-ai-mapper.com (MOSS AI Data Migration Studio) banner. */
export default function MossMapperPreview({ locale }: { locale: Locale }) {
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
          ? 'Aperçu de la page d’accueil de moss-ai-mapper.com (MOSS AI Data Migration Studio)'
          : 'Preview of the moss-ai-mapper.com (MOSS AI Data Migration Studio) workspace'
      }
    >
      <div className="flex items-center gap-[6px] py-[10px] px-[14px] border-b border-solid border-border-glass bg-[#151515]">
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <i className="w-[9px] h-[9px] rounded-full bg-[#ffffff2e]" />
        <span className="flex-1 max-w-[320px] mx-auto rounded-[6px] bg-[#ffffff0d] [font:11px/22px_var(--font-geist-mono,monospace)] text-center">
          moss-ai-mapper.com
        </span>
      </div>
      <div className="overflow-hidden" aria-hidden="true">
        <div className="sp-page pt-[14px] px-[clamp(12px,3vw,32px)] pb-[30px] bg-[linear-gradient(180deg,#16182c,#0e1019_60%,#0b0b0b)]">
          <div className="flex flex-wrap items-center justify-center gap-y-[6px] gap-x-[14px] text-[11px]">
            <b className="mr-auto max-[680px]:mr-0 text-text-primary tracking-[0.04em]">
              MOSS AI DATA MIGRATION STUDIO
            </b>
            <span className="max-[680px]:hidden">Migrations</span>
            <span className="max-[680px]:hidden">Schema &amp; Glossary</span>
            <span className="max-[680px]:hidden">AI Mapping</span>
            <span className="max-[680px]:hidden">ER Diagrams</span>
            <span className="max-[680px]:hidden">Reports</span>
            <span className="max-[680px]:hidden">History</span>
          </div>
          <div className="pt-[clamp(28px,5vw,56px)] pb-[28px] px-0 text-center">
            <p className="m-0 text-text-primary [font:600_clamp(20px,3.4vw,34px)/1.15_var(--font-display,sans-serif)] tracking-[-0.02em]">
              AI-Powered Legacy Database Migration &amp; Schema Mapping
            </p>
            <p className="mt-[10px] mb-[18px] mx-0 text-[12px]">
              OpenAI LLM Semantic Matching · LangGraph Python Pipeline · Interactive ER Diagrams · Pre-Execution Validation
            </p>
            <p className="flex flex-wrap justify-center gap-[8px] m-0 text-[12px]">
              <span className="py-[7px] px-[14px] border border-solid border-transparent rounded-[8px] bg-accent text-[#07121f] font-semibold">
                AI Column Mapping
              </span>
              <span className="py-[7px] px-[14px] border border-solid border-[#ffffff24] rounded-[8px] text-text-primary">
                SQL / PDF / Excel Export
              </span>
            </p>
          </div>
          <div className="grid grid-cols-4 max-[640px]:grid-cols-2 gap-[8px] max-w-[760px] mx-auto">
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">AI Column Mapping</b>OpenAI + LangGraph
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">Business Glossary</b>Domain Context
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">Validation &amp; Transforms</b>Implicit FKs
            </span>
            <span className="p-[12px] border border-solid border-border-glass rounded-[10px] bg-[#ffffff08] text-[11px]">
              <b className="block text-text-primary text-[12.5px]">SQL / PDF / Excel</b>Multi-Format Export
            </span>
          </div>
        </div>
      </div>
    </div>
  )
}
