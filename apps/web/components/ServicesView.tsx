'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { CASE_STUDIES, type Locale, SERVICES_COPY } from '@portfolio/shared'
import ClientOnly from '@/components/ClientOnly'
import ProjectActionLinks from '@/components/ProjectActionLinks'
import SiteDock from '@/components/SiteDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import ThreeAmbientGrid from '@/components/three/AmbientGrid'
import { prefersReducedMotion } from '@/lib/motion'
import { mountReveals } from '@/lib/reveal'
import s from './ServicesView.module.css'

const ICONS: Record<string, string> = {
  '01': 'M12 3 3 8l9 5 9-5-9-5ZM3 13l9 5 9-5M3 17.5l9 5 9-5',
  '02': 'M9 3v3M15 3v3M9 18v3M15 18v3M3 9h3M3 15h3M18 9h3M18 15h3M6 6h12v12H6zM10 10h4v4h-4z',
  '03': 'M4 4h16v7H4zM4 13h16v7H4zM8 7.5h.01M8 16.5h.01',
}

const SECTION_CLS = 'py-[48px] [border-top:var(--hairline)] scroll-mt-[16px]'
const SEC_HEADING_CLS = 'm-0 mb-[8px] font-display text-[clamp(24px,3vw,32px)] tracking-[-0.02em]'
const LEDE_CLS = 'm-0 mb-[24px] max-w-[60ch]'
const CLOSING_BTN_BASE =
  'inline-flex items-center min-h-[44px] px-[20px] [border:var(--hairline)] rounded-full text-[14px] font-medium no-underline [transition:transform_var(--duration-press)_var(--ease-out)] active:scale-[var(--scale-press)]'

export default function ServicesView({ locale }: { locale: Locale }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const processRef = useRef<HTMLDivElement>(null)
  const lineRef = useRef<HTMLElement>(null)
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(null)

  const toggleFaq = (idx: number) => {
    setOpenFaqIndex((prev) => (prev === idx ? null : idx))
  }

  const copy = SERVICES_COPY[locale]

  const services = useMemo(() => {
    const isFr = locale === 'fr'
    return [
      {
        num: '01',
        title: isFr ? 'Développement full-stack' : 'Full-Stack Development',
        description: isFr
          ? 'Interface, API REST, base de données et authentification — conçus pour la production.'
          : 'UI, REST APIs, database, and auth—built for production.',
        capabilities: ['React', 'Next.js', 'Node.js', 'FastAPI', 'PostgreSQL', 'MongoDB'],
        workSlug: 'ssnlc',
        sampleLabel: isFr ? 'Exemple : SSNLC.IN' : 'Example: SSNLC.IN',
      },
      {
        num: '02',
        title: isFr ? 'Intégration IA & automatisation' : 'AI Integration & Automation',
        description: isFr
          ? 'Fonctionnalités LLM, analyse de PDF/documents et extraction structurée intégrées à votre application.'
          : 'LLM features, PDF/document parsing, and structured extraction wired into your app.',
        capabilities: isFr
          ? ['Gemini', 'Groq', 'Validation côté serveur', 'Pipelines documentaires']
          : ['Gemini', 'Groq', 'Server-side validation', 'Document pipelines'],
        workSlug: 'interviewiq',
        sampleLabel: isFr ? 'Exemple : InterviewIQ.AI' : 'Example: InterviewIQ.AI',
      },
      {
        num: '03',
        title: isFr ? 'DevOps & infrastructure' : 'DevOps & Infrastructure',
        description: isFr
          ? 'Applications conteneurisées sur VPS Linux avec HTTPS automatique et CI/CD.'
          : 'Containerized apps on Linux VPS with automated HTTPS and CI/CD.',
        capabilities: ['Docker', 'Linux', 'Traefik', 'Caddy', 'GitHub Actions'],
        workSlug: 'vps-infra',
        sampleLabel: isFr ? 'Exemple : VPS Infrastructure' : 'Example: VPS Infrastructure',
      },
    ]
  }, [locale])

  const selectedWork = useMemo(() => {
    const isFr = locale === 'fr'
    const specs = [
      {
        slug: 'ssnlc',
        title: 'SSNLC.IN',
        tags: isFr ? 'Full-Stack · Production' : 'Full-Stack · Production',
        summary: isFr
          ? 'Portail institutionnel en production pour SSNLC Law College. Next.js, Express.js, MongoDB Atlas.'
          : 'Live institutional portal for SSNLC Law College. Next.js, Express.js, MongoDB Atlas.',
      },
      {
        slug: 'interviewiq',
        title: 'InterviewIQ.AI',
        tags: isFr ? 'IA · Full-Stack · Docker' : 'AI · Full-Stack · Docker',
        summary: isFr
          ? 'Simulateur d’entretien IA qui analyse les CV PDF et fiches de poste en questions ciblées.'
          : 'AI mock interviewer that parses resume PDFs and JDs into tailored questions.',
      },
      {
        slug: 'kisanpool',
        title: 'KisanPool',
        tags: isFr ? 'Prix Hackathon · Mobile' : 'Hackathon Winner · Mobile',
        summary: isFr
          ? 'Application de transport agricole partagé reliant les agriculteurs aux véhicules vérifiés avec suivi en direct et partage des frais.'
          : 'Shared produce transport app matching farmers to nearby verified vehicles with live tracking and split fares.',
      },
      {
        slug: 'vps-infra',
        title: isFr ? 'Infrastructure VPS' : 'VPS Infrastructure',
        tags: 'DevOps · Docker',
        summary: isFr
          ? 'Stack Linux auto-hébergée exécutant des applications conteneurisées derrière Traefik/Caddy avec SSL auto et GitHub Actions.'
          : 'Self-hosted Linux stack running containerized apps behind Traefik/Caddy with auto-SSL and GitHub Actions.',
      },
    ]
    return specs.map((spec) => {
      const study = CASE_STUDIES[spec.slug]
      return {
        slug: spec.slug,
        title: spec.title,
        year: study.year,
        tags: spec.tags,
        techStack: study.techStack,
        liveUrl: study.liveUrl,
        repoUrl: study.repoUrl,
        summary: spec.summary,
      }
    })
  }, [locale])

  const processSteps = useMemo(
    () =>
      copy.processSteps.map((step, index) => ({
        num: String(index + 1).padStart(2, '0'),
        title: step.title,
        description: step.description,
      })),
    [copy],
  )

  const stackGroups = useMemo(() => {
    const isFr = locale === 'fr'
    return [
      { label: 'Frontend', items: 'React, Next.js, Vite, TypeScript, Tailwind CSS, React Native' },
      { label: 'Backend', items: 'Node.js, Express.js, Python, FastAPI, REST APIs' },
      { label: isFr ? 'Données' : 'Data', items: 'PostgreSQL, MongoDB, Prisma, Supabase, Cloud Firestore, Cloudflare R2' },
      { label: isFr ? 'Infra & IA' : 'Infra & AI', items: 'Docker, Linux, Traefik, Caddy, GitHub Actions, Gemini, Groq' },
    ]
  }, [locale])

  useEffect(() => {
    const unmountReveals = mountReveals(rootRef.current)
    let ctx: gsap.Context | null = null
    if (!prefersReducedMotion() && processRef.current && lineRef.current) {
      gsap.registerPlugin(ScrollTrigger)
      ctx = gsap.context(() => {
        gsap.fromTo(
          lineRef.current,
          { '--p': 0 },
          {
            '--p': 1,
            ease: 'none',
            scrollTrigger: {
              trigger: processRef.current,
              start: 'top 85%',
              end: 'top 40%',
              scrub: 0.4,
            },
          },
        )
      })
    }
    return () => {
      unmountReveals()
      ctx?.revert()
    }
  }, [])

  const isFr = locale === 'fr'

  return (
    <div ref={rootRef} className="app-root">
      <SiteHeader locale={locale} />
      <main className="page">
        <div>
          <div>
            <div>
              {/* 1. Overview */}
              <header
                id="overview"
                className="relative flex flex-col items-center pt-[clamp(56px,9vw,104px)] pb-[64px] text-center"
              >
                <div
                  className="pointer-events-none absolute top-0 bottom-0 left-[calc(50%-50vw)] w-screen"
                  aria-hidden="true"
                >
                  <ClientOnly>
                    <ThreeAmbientGrid />
                  </ClientOnly>
                </div>
                <h1 className="relative m-0 max-w-[18ch] font-display text-[clamp(38px,7vw,72px)] leading-[1.02] tracking-[-0.035em]">
                  {isFr ? 'De l’idée à la mise en production.' : 'From idea to production.'}
                </h1>
                <p className="relative m-0 mt-[20px] max-w-[52ch] text-[18px]">
                  {isFr
                    ? 'Un seul ingénieur pour votre application web, vos fonctionnalités IA et votre serveur Linux.'
                    : 'One engineer for your web app, AI features, and Linux server.'}
                </p>
                <div className="relative mt-[28px] flex flex-wrap gap-[12px]">
                  <Link
                    href={isFr ? '/fr/audit' : '/audit'}
                    className="btn btn-primary"
                    data-magnetic=""
                  >
                    {isFr ? 'Discuter d’un projet' : 'Discuss a project'}
                  </Link>
                  <Link
                    href={isFr ? '/fr/work' : '/work'}
                    className="btn border-phosphor-50 text-accent"
                    data-magnetic=""
                  >
                    {isFr ? 'Voir les projets' : 'Explore work'} <span aria-hidden="true">→</span>
                  </Link>
                </div>
              </header>

              {/* 2. Services */}
              <section id="services" className={SECTION_CLS} aria-labelledby="srv-services-heading">
                <h2 id="srv-services-heading" className={SEC_HEADING_CLS}>
                  {copy.headings.services}
                </h2>
                {copy.ledes.services && <p className={LEDE_CLS}>{copy.ledes.services}</p>}

                <div
                  className="mt-[24px] grid grid-cols-[repeat(3,minmax(0,1fr))] gap-[16px] max-[860px]:grid-cols-[minmax(0,1fr)]"
                  data-reveal-stagger=""
                >
                  {services.map((service) => (
                    <article
                      key={service.num}
                      className="glass flex min-w-0 flex-col p-[24px]"
                    >
                      <div className="mb-[12px] flex items-center gap-[12px]">
                        <svg
                          className="flex-none text-accent"
                          width={22}
                          height={22}
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth={1.6}
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d={ICONS[service.num]} />
                        </svg>
                        <h3 className="m-0 text-[18px]">{service.title}</h3>
                      </div>

                      <div className="flex flex-1 flex-col">
                        <p className="m-0 mb-[16px] text-[14px]">{service.description}</p>

                        <ul className="m-0 mb-[24px] flex list-none flex-wrap gap-[6px] p-0">
                          {service.capabilities.map((cap) => (
                            <li
                              key={cap}
                              className="rounded-full [border:var(--hairline)] px-[10px] py-[3px] font-geist-mono text-[12px]"
                            >
                              {cap}
                            </li>
                          ))}
                        </ul>

                        <div className="mt-auto flex flex-col">
                          <Link
                            href={isFr ? `/fr/work/${service.workSlug}` : `/work/${service.workSlug}`}
                            className="inline-flex min-h-[36px] items-center gap-[6px] text-[14px] text-text-primary underline-offset-[4px]"
                          >
                            {service.sampleLabel}
                          </Link>
                          <Link
                            href={isFr ? '/fr/audit' : '/audit'}
                            className="inline-flex min-h-[36px] items-center gap-[6px] text-[14px] text-text-primary underline-offset-[4px]"
                          >
                            <span>{isFr ? 'Discuter d’un projet' : 'Discuss a project'}</span>
                            <span aria-hidden="true">→</span>
                          </Link>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* 3. Selected Work */}
              <section id="work" className={SECTION_CLS} aria-labelledby="srv-work-heading">
                <h2 id="srv-work-heading" className={SEC_HEADING_CLS}>
                  {copy.headings.work}
                </h2>
                {copy.ledes.work && <p className={LEDE_CLS}>{copy.ledes.work}</p>}

                <div
                  className="mt-[24px] grid grid-cols-[repeat(auto-fit,minmax(min(100%,300px),1fr))] gap-[16px]"
                  data-reveal-stagger=""
                >
                  {selectedWork.map((item) => (
                    <article
                      key={item.slug}
                      className="relative flex min-w-0 flex-col justify-between gap-[16px] rounded-card [border:var(--hairline)] bg-surface-card p-[24px]"
                    >
                      <Link
                        href={isFr ? `/fr/work/${item.slug}` : `/work/${item.slug}`}
                        className="absolute inset-0 rounded-[inherit]"
                        aria-label={`${item.title} — ${isFr ? 'Lire l’étude de cas' : 'Read case study'}`}
                      />
                      <div>
                        <div className="flex items-center justify-between gap-[12px]">
                          <span className="font-semibold text-text-primary">{item.title}</span>
                          <span className="font-geist-mono text-[12px] text-text-muted">{item.year}</span>
                        </div>
                        <p className="m-0 mt-[10px] text-[14px]">{item.summary}</p>
                      </div>
                      <div className="flex items-center justify-between gap-[12px]">
                        <span className="font-geist-mono text-[12px] text-text-muted">{item.tags}</span>
                        <div className="flex items-center justify-between gap-[12px]">
                          {(item.liveUrl || item.repoUrl) && (
                            <div className="relative z-[1]">
                              <ProjectActionLinks
                                liveUrl={item.liveUrl}
                                repoUrl={item.repoUrl}
                                projectName={item.title}
                                locale={locale}
                                variant="icon"
                              />
                            </div>
                          )}
                          <span aria-hidden="true">↗</span>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>

              {/* 4. Process */}
              <section id="process" className={SECTION_CLS} aria-labelledby="srv-process-heading">
                <h2 id="srv-process-heading" className={SEC_HEADING_CLS}>
                  {copy.headings.process}
                </h2>
                {copy.ledes.process && <p className={LEDE_CLS}>{copy.ledes.process}</p>}

                <div ref={processRef} className="mt-[32px]">
                  <div className="h-[2px] bg-border-glass" aria-hidden="true">
                    <i ref={lineRef} className={s.lineBar} />
                  </div>
                  <ol className="m-0 grid list-none grid-cols-[repeat(4,minmax(0,1fr))] gap-[24px] p-0 max-[860px]:grid-cols-[repeat(2,minmax(0,1fr))] max-[520px]:grid-cols-[minmax(0,1fr)]">
                    {processSteps.map((step) => (
                      <li key={step.num} className="pt-[20px]">
                        <span className="font-geist-mono text-[12px] text-accent">{step.num}</span>
                        <h3 className="my-[6px] text-[16px]">{step.title}</h3>
                        <p className="m-0 text-[14px]">{step.description}</p>
                      </li>
                    ))}
                  </ol>
                </div>
              </section>

              {/* 5. Technology Stack */}
              <section id="stack" className={SECTION_CLS} aria-labelledby="srv-stack-heading">
                <h2 id="srv-stack-heading" className={SEC_HEADING_CLS}>
                  {copy.headings.stack}
                </h2>
                {copy.ledes.stack && <p className={LEDE_CLS}>{copy.ledes.stack}</p>}

                <dl className="m-0 mt-[24px] grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-[24px]">
                  {stackGroups.map((group) => (
                    <div key={group.label}>
                      <dt className="mb-[6px] text-[14px] font-semibold text-accent">{group.label}</dt>
                      <dd className="m-0 text-[14px]">
                        {group.items.split(', ').map((chip) => (
                          <span
                            key={chip}
                            className="mr-[6px] mb-[6px] inline-block rounded-full [border:var(--hairline)] px-[10px] py-[3px] font-geist-mono text-[12px]"
                          >
                            {chip}
                          </span>
                        ))}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>

              {/* 6. FAQ */}
              <section id="faq" className={SECTION_CLS} aria-labelledby="srv-faq-heading">
                <h2 id="srv-faq-heading" className={SEC_HEADING_CLS}>
                  {copy.headings.faq}
                </h2>

                <div className="mt-[16px] flex flex-col gap-[10px]" data-reveal-stagger="">
                  {copy.faqs.map((faq, idx) => {
                    const isOpen = openFaqIndex === idx
                    return (
                      <div
                        key={faq.question}
                        className={`${s.item} ${isOpen ? s.isOpen : ''} rounded-card [border:var(--hairline)] bg-surface-card px-[18px]`}
                      >
                        <h3 className="m-0">
                          <button
                            id={`srv-faq-trigger-${idx}`}
                            type="button"
                            className="flex min-h-[56px] w-full cursor-pointer items-center justify-between gap-[16px] border-0 bg-transparent py-[8px] text-left text-[16px] text-text-primary"
                            aria-expanded={isOpen}
                            aria-controls={`srv-faq-panel-${idx}`}
                            onClick={() => toggleFaq(idx)}
                          >
                            <span>{faq.question}</span>
                            <svg
                              className={s.chevron}
                              width={16}
                              height={16}
                              viewBox="0 0 16 16"
                              fill="none"
                              aria-hidden="true"
                            >
                              <path
                                d="M8 3V13M3 8H13"
                                stroke="currentColor"
                                strokeWidth={1.5}
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              />
                            </svg>
                          </button>
                        </h3>
                        <div
                          id={`srv-faq-panel-${idx}`}
                          className={s.panel}
                          role="region"
                          aria-labelledby={`srv-faq-trigger-${idx}`}
                          aria-hidden={!isOpen}
                        >
                          <div className="min-h-0 overflow-hidden">
                            <p className="m-0 mb-[20px] max-w-[66ch] text-[14px] leading-[1.7]">
                              {faq.answer}
                            </p>
                          </div>
                        </div>
                      </div>
                    )
                  })}
                </div>
              </section>

              {/* 7. Contact */}
              <section id="contact" className="pt-[56px] [border-top:var(--hairline)]" aria-labelledby="srv-contact-heading">
                <h2 id="srv-contact-heading" className="m-0 font-display text-[clamp(28px,4vw,44px)]">
                  {isFr ? 'Un projet en tête ?' : 'Have a project in mind?'}
                </h2>
                <p className="m-0 mt-[20px] max-w-[52ch] text-[18px]">
                  {isFr ? 'Décrivez-moi ce que vous construisez.' : 'Tell me what you’re building.'}
                </p>
                <div className="mt-[28px] flex flex-wrap gap-[12px]">
                  <Link
                    href={isFr ? '/fr/audit' : '/audit'}
                    className={`${CLOSING_BTN_BASE} bg-text-primary text-bg`}
                  >
                    {isFr ? 'Discuter d’un projet' : 'Discuss a project'}
                  </Link>
                  <Link
                    href={isFr ? '/fr/work' : '/work'}
                    className={`${CLOSING_BTN_BASE} text-text-primary`}
                  >
                    {isFr ? 'Voir les projets' : 'Explore work'}
                  </Link>
                </div>
              </section>
            </div>
          </div>
        </div>
        <SiteFooter locale={locale} />
      </main>

      <SiteDock locale={locale} activeTab="services" />
    </div>
  )
}
