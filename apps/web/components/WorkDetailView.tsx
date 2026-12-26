'use client'

import Link from 'next/link'
import { type ComponentType, useMemo, useRef } from 'react'
import { CASE_STUDIES, getLocalizedProject, type Locale } from '@portfolio/shared'
import ClientOnly from '@/components/ClientOnly'
import ProjectActionLinks from '@/components/ProjectActionLinks'
import SiteDock from '@/components/SiteDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import TechStackBadges from '@/components/TechStackBadges'
import InterviewPreview from '@/components/case/InterviewPreview'
import KisanPreview from '@/components/case/KisanPreview'
import PhotoPreview from '@/components/case/PhotoPreview'
import SsnlcPreview from '@/components/case/SsnlcPreview'
import VpsArchitecture3D from '@/components/three/cases/VpsArchitecture3D'
import { useScrollReveal } from '@/hooks/useScrollReveal'
import styles from './WorkDetailView.module.css'

const PREVIEWS: Record<string, ComponentType<{ locale: Locale }>> = {
  ssnlc: SsnlcPreview,
  interviewiq: InterviewPreview,
  kisanpool: KisanPreview,
  photostudio: PhotoPreview,
}

const KIND: Record<string, [string, string]> = {
  ssnlc: ['CLIENT', 'CLIENT'],
  interviewiq: ['AI INTEGRATION', 'INTÉGRATION IA'],
  kisanpool: ['HACKATHON WINNER', 'LAURÉAT HACKATHON'],
  photostudio: ['CLIENT', 'CLIENT'],
  'vps-infra': ['DEVOPS', 'DEVOPS'],
}

const host = (url: string) => url.replace(/^https?:\/\//, '').replace(/\/$/, '')
const factHref = (value: string) => (/^[a-z0-9-]+(\.[a-z0-9-]+)+(\/\S*)?$/i.test(value) ? `https://${value}` : undefined)

const cx = (...parts: Array<string | false | null | undefined>) => parts.filter(Boolean).join(' ')

const BTN =
  'inline-flex items-center gap-2 min-h-[44px] px-[18px] border border-solid rounded-[10px] text-[14px] font-medium no-underline'
const BTN_PLAIN = 'border-border-glass-mid text-text-primary'
const BTN_PRIMARY = 'border-accent bg-accent shadow-(--glow-shadow) text-[#07121f]'

const MAIN_SECTION = '[&+section]:mt-9'
const MAIN_H2 =
  "m-0 mb-3.5 text-text-primary text-[20px] after:content-[''] after:block after:w-8 after:h-0.5 after:mt-2 after:bg-accent"
const MAIN_P = 'max-w-[66ch] m-0 mb-3.5 leading-[1.75]'
const MAIN_UL = 'm-0 pl-[18px] leading-[1.8]'
const MAIN_LI = 'marker:text-accent'

export default function WorkDetailView({ locale, slug }: { locale: Locale; slug: string }) {
  const fr = locale === 'fr'
  const base = fr ? '/fr' : ''
  const study = useMemo(() => getLocalizedProject(slug, locale), [slug, locale])
  const relatedProjects = useMemo(
    () => study.relatedSlugs.map((s) => getLocalizedProject(s, locale)),
    [study, locale],
  )

  const Preview = PREVIEWS[study.slug]
  const isVps = study.slug === 'vps-infra'
  const isInterview = study.slug === 'interviewiq'
  const isKisan = study.slug === 'kisanpool'

  const number = Object.keys(CASE_STUDIES).indexOf(study.slug) + 1
  const eyebrow = `${fr ? 'ÉTUDE DE CAS' : 'CASE STUDY'} · ${String(number).padStart(2, '0')} · ${KIND[study.slug]?.[fr ? 1 : 0] ?? ''}`

  // "SSNLC.IN: SSNLC Law College" renders as a short headline plus a chip.
  const nameParts = study.name.split(/\s*:\s+/)
  const title = nameParts[0]
  const alias = nameParts[1]

  // Counts taken from the KisanPool facts and highlights, not performance claims.
  const stats = isKisan
    ? [
        { value: 60, suffix: '/40', label: fr ? 'partage du coût du trajet' : 'trip cost split' },
        { value: 2, suffix: '', label: fr ? 'rôles dans une seule app Expo' : 'user roles in one Expo app' },
        { value: 5, suffix: '', label: fr ? 'services tiers intégrés' : 'third-party integrations' },
      ]
    : []

  const isAward = (label: string) => isKisan && (label === 'Award' || label === 'Distinction')

  const rootRef = useRef<HTMLDivElement>(null)
  useScrollReveal(rootRef, [slug, locale])

  const stackLabel = fr ? 'Technologies utilisées' : 'Technology stack'

  return (
    <div ref={rootRef} className="app-root">
      <SiteHeader locale={locale} />
      <main className="page">
        <article className={cx('cs', `cs-${study.slug}`, isKisan && styles.kisan)}>
          <nav
            className={cx(styles.enter, 'flex flex-wrap items-center gap-x-4 gap-y-1 pt-4 text-[14px]')}
            aria-label={fr ? 'Fil d’Ariane' : 'Breadcrumb'}
          >
            <Link href={`${base}/work`} className="inline-flex items-center min-h-[44px] text-accent no-underline">
              ← {fr ? 'Toutes les études de cas' : 'All case studies'}
            </Link>
            <span aria-hidden="true" className="font-geist-mono text-[12px] leading-[normal] text-text-dim">
              /work/{study.slug}
            </span>
          </nav>

          <div
            className={cx(
              isVps && 'grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-6 max-[860px]:grid-cols-[minmax(0,1fr)]',
            )}
          >
            <header
              className={cx(
                styles.head,
                'min-w-0 pt-[clamp(24px,5vw,56px)] pb-8',
                isInterview && 'flex flex-col items-center text-center',
              )}
            >
              <p className="m-0 mb-3.5 text-accent font-geist-mono text-[12px] leading-[normal] tracking-[0.14em] [--cs-delay:40ms]">
                {eyebrow}
              </p>
              <h1 className="m-0 text-text-primary font-display text-[clamp(34px,6vw,60px)] leading-[1.06] tracking-[-0.03em] [overflow-wrap:anywhere] [--cs-delay:80ms]">
                {title}
              </h1>
              {alias && (
                <p className="inline-block mt-3.5 mb-0 mx-0 px-3 py-1 border border-solid border-border-glass rounded-[999px] text-[13px] [--cs-delay:120ms]">
                  {alias}
                </p>
              )}
              <p className="mt-3.5 mb-0 mx-0 text-text-soft text-[17px] [--cs-delay:120ms]">{study.roleLabel}</p>
              <p className="max-w-[62ch] mt-2.5 mb-5 mx-0 leading-[1.65] [--cs-delay:120ms]">{study.summary}</p>
              <ul
                className={cx(
                  'flex flex-wrap gap-2 m-0 p-0 list-none [--cs-delay:160ms]',
                  isInterview && 'justify-center',
                )}
                aria-label={stackLabel}
              >
                {study.techStack.map((tech) => (
                  <li
                    key={tech}
                    className="px-3 py-1 border border-solid border-phosphor-outline rounded-[999px] bg-[#78beff0d] text-accent text-[12.5px]"
                  >
                    {tech}
                  </li>
                ))}
              </ul>
              <div className={cx('flex flex-wrap gap-2.5 mt-6 [--cs-delay:160ms]', isInterview && 'justify-center')}>
                {study.liveUrl && (
                  <a className={cx(styles.btn, BTN, BTN_PRIMARY)} href={study.liveUrl} target="_blank" rel="noopener noreferrer">
                    {fr ? 'En ligne' : 'Live'} {host(study.liveUrl)} <span aria-hidden="true">↗</span>
                  </a>
                )}
                {study.repoUrl && (
                  <a
                    className={cx(styles.btn, BTN, study.liveUrl ? BTN_PLAIN : BTN_PRIMARY)}
                    href={study.repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    GitHub <span aria-hidden="true">↗</span>
                  </a>
                )}
                <Link href={`${fr ? '/fr' : '/'}?work=${study.slug}`} className={cx(styles.btn, BTN, BTN_PLAIN)}>
                  {fr ? 'Aperçu rapide' : 'Quick view'}
                </Link>
              </div>
            </header>

            {isVps && (
              <div
                className={cx(
                  styles.enter,
                  'overflow-hidden border border-solid border-accent rounded-[16px] bg-[#0e0e0e] shadow-(--glow-shadow) [--cs-delay:200ms]',
                  'h-[420px] max-[860px]:h-[300px]',
                )}
              >
                <ClientOnly>
                  <VpsArchitecture3D locale={locale} />
                </ClientOnly>
              </div>
            )}
          </div>

          {Preview && (
            <div
              className={cx(
                styles.enter,
                'overflow-hidden border border-solid border-accent rounded-[16px] bg-[#0e0e0e] shadow-(--glow-shadow) [--cs-delay:200ms]',
              )}
              data-reveal
            >
              <Preview locale={locale} />
            </div>
          )}

          {stats.length > 0 && (
            <ul
              className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-3 mt-5 mb-0 mx-0 p-0 list-none text-[13px] max-[480px]:grid-cols-[minmax(0,1fr)]"
              data-reveal
            >
              {stats.map((stat) => (
                <li
                  key={stat.label}
                  className="p-4 border border-solid border-border-glass rounded-[12px] bg-surface-card"
                >
                  <b className="block text-text-primary font-display font-semibold text-[28px] leading-[normal] tabular-nums">
                    <span data-count={stat.value}>{stat.value}</span>
                    {stat.suffix}
                  </b>{' '}
                  {stat.label}
                </li>
              ))}
            </ul>
          )}

          <div
            className={cx(
              styles.enter,
              'grid grid-cols-[minmax(0,1fr)_minmax(0,360px)] items-start gap-10 py-12 max-[860px]:grid-cols-[minmax(0,1fr)] [--cs-delay:240ms]',
            )}
          >
            <div>
              {study.overview?.length ? (
                <section className={MAIN_SECTION} data-reveal>
                  <h2 className={MAIN_H2}>{fr ? 'Aperçu du projet' : 'Project overview'}</h2>
                  {study.overview.map((para, i) => (
                    <p key={i} className={MAIN_P}>
                      {para}
                    </p>
                  ))}
                </section>
              ) : null}
              <section className={MAIN_SECTION} data-reveal>
                <h2 className={MAIN_H2}>{fr ? 'Points techniques clés' : 'Technical highlights'}</h2>
                <ul className={MAIN_UL}>
                  {study.highlights.map((item) => (
                    <li key={item} className={MAIN_LI}>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
              <section className={MAIN_SECTION} data-reveal>
                <h2 className={MAIN_H2}>{fr ? 'Livrables' : 'Deliverables'}</h2>
                <ul className={MAIN_UL}>
                  {study.deliverables.map((item) => (
                    <li key={item} className={MAIN_LI}>
                      {item}
                    </li>
                  ))}
                </ul>
              </section>
            </div>

            {study.facts?.length ? (
              <aside
                className="sticky top-6 p-[22px] border border-solid border-accent rounded-[14px] bg-surface-card font-geist-mono text-[12.5px] leading-[1.6] max-[860px]:static"
                aria-labelledby="cs-facts-heading"
                data-reveal
              >
                <h2
                  id="cs-facts-heading"
                  className="m-0 mb-2 text-text-primary font-geist-mono font-semibold text-[14px] leading-[normal]"
                >
                  {fr ? 'Faits clés' : 'Key facts'}
                </h2>
                <dl className="m-0">
                  {study.facts.map((fact) => {
                    const href = factHref(fact.value)
                    return (
                      <div
                        key={fact.label}
                        className="grid grid-cols-[96px_minmax(0,1fr)] gap-3 py-2.5 border-t border-solid border-border-glass"
                      >
                        <dt className="text-text-dim">{fact.label}</dt>
                        <dd className="m-0 text-right text-text-primary [overflow-wrap:anywhere]">
                          {isAward(fact.label) ? (
                            <span className="inline-block px-2 py-1 border border-solid border-[rgb(74_222_128/0.4)] rounded-[6px] text-status-success">
                              🏆 {fact.value}
                            </span>
                          ) : href ? (
                            <a href={href} target="_blank" rel="noopener noreferrer" className="text-accent">
                              {fact.value}
                            </a>
                          ) : (
                            fact.value
                          )}
                        </dd>
                      </div>
                    )
                  })}
                </dl>
              </aside>
            ) : null}
          </div>

          <section className="pt-10 border-t border-solid border-border-glass" aria-labelledby="cs-related-heading">
            <h2 id="cs-related-heading" className="m-0 mb-4 text-[15px]">
              {fr ? 'Autres réalisations & services' : 'Related work & services'}
            </h2>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,280px),1fr))] gap-3">
              {relatedProjects.map((rel) => (
                <article
                  key={rel.slug}
                  className="relative min-w-0 p-4 border border-solid border-border-glass rounded-(--radius)"
                  data-reveal
                >
                  <Link
                    href={`${base}/work/${rel.slug}`}
                    className="absolute inset-0 rounded-[inherit]"
                    aria-label={`${rel.name} — ${fr ? 'Lire l’étude de cas' : 'Read case study'}`}
                  />
                  <div className="flex justify-between items-center gap-2 mb-3 text-text-primary">
                    <span>{rel.name}</span>
                    {(rel.liveUrl || rel.repoUrl) && (
                      <span className="relative z-[1]">
                        <ProjectActionLinks
                          liveUrl={rel.liveUrl}
                          repoUrl={rel.repoUrl}
                          projectName={rel.name}
                          locale={locale}
                          variant="icon"
                        />
                      </span>
                    )}
                  </div>
                  <TechStackBadges stack={rel.techStack} compact ariaLabel={stackLabel} />
                </article>
              ))}
            </div>
            <div className="flex flex-wrap gap-x-6 gap-y-0 mt-4">
              <Link href={`${base}/services`} className="inline-flex items-center min-h-[44px] text-text-primary text-[14px]">
                {fr ? 'Services Full-Stack, IA & DevOps' : 'Full-Stack, AI & DevOps services'}
              </Link>
              <Link href={`${base}/about`} className="inline-flex items-center min-h-[44px] text-text-primary text-[14px]">
                {fr ? 'À propos de Lokesh Mendake' : 'About Lokesh Mendake'}
              </Link>
              <Link href={`${base}/audit`} className="inline-flex items-center min-h-[44px] text-text-primary text-[14px]">
                {fr ? 'Demander un audit web gratuit' : 'Request a free web audit'}
              </Link>
            </div>
          </section>
        </article>
        <SiteFooter locale={locale} />
      </main>

      <SiteDock locale={locale} activeTab="works" />
    </div>
  )
}
