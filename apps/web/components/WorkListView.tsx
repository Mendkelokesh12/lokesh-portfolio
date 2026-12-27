'use client'

import { useState } from 'react'
import { CASE_STUDIES, WORK_FILTERS, type Locale, type WorkFilter } from '@portfolio/shared'
import ProjectCards from './ProjectCards'
import SiteDock from './SiteDock'
import SiteFooter from './SiteFooter'
import SiteHeader from './SiteHeader'

const COUNT = String(Object.keys(CASE_STUDIES).length).padStart(2, '0')

export default function WorkListView({ locale }: { locale: Locale }) {
  const [filter, setFilter] = useState<WorkFilter>('all')

  return (
    <div className="app-root">
      <SiteHeader locale={locale} />
      <main className="page">
        <header className="page-head pb-[32px]">
          <p className="eyebrow">
            {locale === 'fr' ? 'Projets' : 'Work'} · {COUNT}
          </p>
          <h1 className="display">
            {locale === 'fr' ? 'Projets et études de cas' : 'Projects and case studies'}
          </h1>
          <p className="lede">
            {locale === 'fr'
              ? 'Applications web full-stack, intégrations IA et infrastructures Windows VPS conteneurisées conçues par Lokesh Mendake.'
              : 'Production full-stack web applications, AI integrations, and containerized Windows VPS infrastructure engineered by Lokesh Mendake.'}
          </p>
          <div
            className="flex flex-wrap gap-[8px] mt-[28px]"
            role="group"
            aria-label={locale === 'fr' ? 'Filtrer les projets' : 'Filter projects'}
          >
            {WORK_FILTERS.map((f) => {
              const active = filter === f.id
              return (
                <button
                  key={f.id}
                  type="button"
                  className={`min-h-[40px] py-0 px-[18px] border border-solid rounded-[999px] text-[14px] cursor-pointer [transition:border-color_var(--duration-quick)_ease,color_var(--duration-quick)_ease] ${
                    active
                      ? 'is-active border-accent bg-phosphor-16 text-text-primary'
                      : 'border-border-glass bg-transparent text-text-body hover:text-text-primary'
                  }`}
                  aria-pressed={active}
                  onClick={() => setFilter(f.id)}
                >
                  {f[locale]}
                </button>
              )
            })}
          </div>
        </header>
        <ProjectCards locale={locale} filter={filter} />
        <SiteFooter locale={locale} />
      </main>
      <SiteDock locale={locale} activeTab="works" />
    </div>
  )
}
