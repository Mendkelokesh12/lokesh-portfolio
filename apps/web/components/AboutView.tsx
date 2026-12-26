'use client'

import Link from 'next/link'
import { useEffect, useMemo, useRef, useState } from 'react'
import { formatAgo, type GhStatus, type Locale } from '@portfolio/shared'
import ClientOnly from '@/components/ClientOnly'
import SiteDock from '@/components/SiteDock'
import SiteFooter from '@/components/SiteFooter'
import SiteHeader from '@/components/SiteHeader'
import HalftonePortrait3D from '@/components/three/HalftonePortrait3D'
import { useReveals } from '@/hooks/useReveals'
import { apiFetch } from '@/lib/api'
import { formatIndiaTime } from '@/lib/dossier.mjs'
import s from './AboutView.module.css'

const ID_ROW =
  'grid grid-cols-[120px_minmax(0,1fr)] gap-[16px] py-[12px] px-[18px] [border-top:var(--hairline)] first:border-t-0 text-[14px] max-[760px]:grid-cols-[minmax(0,1fr)] max-[760px]:gap-[2px]'
const ID_DT = 'text-text-muted'
const ID_DD = 'm-0 text-text-secondary'
const INLINE_LINK = 'text-text-primary underline-offset-[3px]'
const LINK_SEP = 'mx-[6px]'
const CELL = `${s.cell} flex flex-col gap-[6px] min-w-0 h-[112px] py-[18px] px-[20px]`
const LABEL = 'text-[12px] leading-[18px] text-text-muted'
const VALUE = 'block h-[26px] leading-[26px] text-text-primary text-[17px] font-medium'
const CELL_MONO = 'mono block h-[18px] leading-[18px]'
const CLIP = 'overflow-hidden whitespace-nowrap text-ellipsis'
const GH = 'flex flex-col gap-[6px] min-w-0 no-underline'
const SHIP_ITEM =
  'flex flex-wrap justify-between gap-[4px_16px] py-[14px] [border-bottom:var(--hairline)] no-underline'
const SHIP_NAME = 'text-text-primary font-semibold'
const SHIP_STACK = '[font:12px_var(--font-geist-mono)] text-text-muted'
const CARD = 'glass min-w-0 p-[24px]'
const CARD_H2 = 'm-[0_0_20px] [font:600_13px_var(--font-geist-mono)] tracking-[0.12em] uppercase text-accent'
const TL_ROW = 'grid grid-cols-[minmax(0,1fr)_auto] gap-[16px] pb-[20px]'
const TL_STRONG = 'text-text-primary'
const TL_DESC = 'm-[6px_0_0] max-w-[62ch] text-[14px]'
const TL_RIGHT = '[font:12px_var(--font-geist-mono)] text-text-muted whitespace-nowrap'
const STACK_ROW =
  'grid grid-cols-[140px_minmax(0,1fr)] gap-[16px] py-[10px] [border-bottom:var(--hairline)] text-[14px] max-[760px]:grid-cols-[minmax(0,1fr)] max-[760px]:gap-[2px]'

export default function AboutView({ locale }: { locale: Locale }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [indiaTime, setIndiaTime] = useState('')
  const [gh, setGh] = useState<GhStatus | null>(null)
  const [ghFailed, setGhFailed] = useState(false)
  const [nowMs, setNowMs] = useState(0)
  const ghAgo = useMemo(() => (gh && nowMs ? formatAgo(gh.at, nowMs, locale) : ''), [gh, nowMs, locale])

  useReveals(rootRef)

  useEffect(() => {
    let cancelled = false
    setIndiaTime(formatIndiaTime())
    setNowMs(Date.now())

    // Client only, so the prerendered page never waits on GitHub. Space is reserved
    // while loading; on any failure the fallback link is shown.
    ;(async () => {
      try {
        const data = await apiFetch<GhStatus | null>('/api/gh-status')
        if (cancelled) return
        if (data && typeof data.repo === 'string') setGh(data)
        else setGhFailed(true)
      } catch {
        if (!cancelled) setGhFailed(true)
      }
    })()

    const clockTimer = setInterval(() => {
      setIndiaTime(formatIndiaTime())
      setNowMs(Date.now())
    }, 30000)

    return () => {
      cancelled = true
      clearInterval(clockTimer)
    }
  }, [])

  const fr = locale === 'fr'

  return (
    <div ref={rootRef} className="app-root">
      <SiteHeader locale={locale} />
      <main className="page">
        <header className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-[clamp(24px,4vw,40px)] items-center pt-[clamp(32px,7vw,72px)] pb-[40px] max-[760px]:grid-cols-[minmax(0,1fr)]">
          <div className="glass relative grid place-items-center min-w-0 pt-[20px] px-[20px] pb-[48px]">
            <div className="relative w-[min(100%,360px)] aspect-[680/840] bg-[radial-gradient(60%_55%_at_50%_42%,var(--color-phosphor-16),transparent)]">
              <ClientOnly>
                <HalftonePortrait3D
                  label={fr ? 'Portrait matriciel phosphore de Lokesh Mendake' : 'Phosphor halftone portrait of Lokesh Mendake'}
                />
              </ClientOnly>
            </div>
            <span className="mono absolute bottom-[16px] left-1/2 [transform:translateX(-50%)] py-[4px] px-[12px] [border:var(--hairline)] rounded-[8px] bg-surface whitespace-nowrap">
              LOKESH MENDAKE // DEV.MATRIX
            </span>
          </div>
          <div className="min-w-0">
            <p className="eyebrow">@lokeshnix · {fr ? 'Développeur full-stack' : 'Full-stack developer'}</p>
            <h1 className="display m-[8px_0_24px]">Lokesh Mendake</h1>
            <div className="glass overflow-hidden">
              <p className="m-0 py-[14px] px-[18px] [border-bottom:var(--hairline)] [font:12px_var(--font-geist-mono)] text-accent">
                KEY_METADATA // {fr ? 'APERÇU' : 'OVERVIEW'}
              </p>
              <dl className="m-0">
                <div className={ID_ROW}>
                  <dt className={ID_DT}>{fr ? 'Spécialités' : 'Focus'}</dt>
                  <dd className={ID_DD}>{fr ? 'Apps web · API REST · DevOps' : 'Web Apps · REST APIs · DevOps'}</dd>
                </div>
                <div className={ID_ROW}>
                  <dt className={ID_DT}>Stack</dt>
                  <dd className={ID_DD}>Next.js · Express · FastAPI · Docker</dd>
                </div>
                <div className={ID_ROW}>
                  <dt className={ID_DT}>{fr ? 'Infrastructure' : 'Infra'}</dt>
                  <dd className={ID_DD}>Linux VPS · Traefik · Caddy · R2</dd>
                </div>
                <div className={ID_ROW}>
                  <dt className={ID_DT}>{fr ? 'Distinction' : 'Recognition'}</dt>
                  <dd className={ID_DD}>
                    {fr ? 'Best Solution · Hackathon Kopargaon 2026' : 'Best Solution · Kopargaon Hackathon ’26'}
                  </dd>
                </div>
                <div className={ID_ROW}>
                  <dt className={ID_DT}>{fr ? 'Liens' : 'Channels'}</dt>
                  <dd className={ID_DD}>
                    <a href="https://github.com/lokeshnix" target="_blank" rel="noopener noreferrer" className={INLINE_LINK}>
                      GitHub ↗
                    </a>
                    <span className={LINK_SEP} aria-hidden="true">
                      ·
                    </span>
                    <a
                      href="https://www.linkedin.com/in/abhay-jadhav-56a623309"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={INLINE_LINK}
                    >
                      LinkedIn ↗
                    </a>
                    <span className={LINK_SEP} aria-hidden="true">
                      ·
                    </span>
                    <a href="mailto:lokeshmendke2003@gmail.com" className={INLINE_LINK}>
                      Email
                    </a>
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </header>

        <section
          className="glass grid grid-cols-[1fr_1fr_2fr] mb-[48px] max-[760px]:grid-cols-[1fr_1fr]"
          aria-label="Live status"
        >
          <div className={CELL}>
            <span className={LABEL}>{fr ? 'Heure locale' : 'Local time'}</span>
            <span className={`${VALUE} font-geist-mono tabular-nums`}>{indiaTime || '--:-- --'}</span>
            <span className={CELL_MONO}>IST · UTC+5:30</span>
          </div>
          <div className={CELL}>
            <span className={LABEL}>{fr ? 'Coordonnées' : 'Coordinates'}</span>
            <span className={VALUE}>Pune, IN</span>
            <span className={CELL_MONO}>18.52° N, 73.86° E</span>
          </div>
          <div className={`${CELL} ${s.commit}`} aria-live="polite" aria-busy={!gh && !ghFailed}>
            <span className={LABEL}>{fr ? 'Dernier commit GitHub' : 'Latest GitHub commit'}</span>
            {gh ? (
              <a className={`${GH} t-reveal`} href={gh.url} title={gh.message} target="_blank" rel="noopener noreferrer">
                <span className={`${VALUE} ${CLIP}`}>{gh.message}</span>
                <span className={`${CELL_MONO} ${CLIP}`}>
                  {gh.repo} · {ghAgo}
                </span>
              </a>
            ) : ghFailed ? (
              <a className={GH} href="https://github.com/lokeshnix" target="_blank" rel="noopener noreferrer">
                <span className={`${VALUE} ${CLIP}`}>{fr ? 'GitHub indisponible' : 'GitHub is unavailable'}</span>
                <span className={`${CELL_MONO} ${CLIP}`}>github.com/lokeshnix</span>
              </a>
            ) : (
              <span className={GH} aria-hidden="true">
                <span className="t-skel block h-[18px] my-[4px]" />
                <span className="t-skel block w-[55%] h-[14px] my-[2px]" />
              </span>
            )}
          </div>
        </section>

        <section className="split">
          <h2>{fr ? 'Profil' : 'Profile'}</h2>
          <div>
            <p className="max-w-[66ch] m-0 text-[17px] leading-[1.7]">
              {fr
                ? 'Je suis développeur Full-Stack et étudiant en B.E. Computer Engineering (SPPU) basé à Pune, Maharashtra, Inde. Je conçois et déploie des applications web, des API REST et des workflows IA avec React, Next.js, Node.js, Express, Python, FastAPI, MongoDB, PostgreSQL et Docker.'
                : 'I’m a Full-Stack Developer and B.E. Computer Engineering student (SPPU) based in Pune, Maharashtra, India. I build and deploy web applications, REST APIs, and AI workflows using React, Next.js, Node.js, Express, Python, FastAPI, MongoDB, PostgreSQL, and Docker.'}
            </p>
          </div>
        </section>

        <section className="split">
          <h2>{fr ? 'Systèmes livrés' : 'Shipped systems'}</h2>
          <div>
            <ul className="m-0 p-0 list-none">
              <li>
                <Link href={fr ? '/fr/work/ssnlc' : '/work/ssnlc'} className={SHIP_ITEM}>
                  <span className={SHIP_NAME}>SSNLC.IN</span>
                  <span className={SHIP_STACK}>Next.js · Express</span>
                </Link>
              </li>
              <li>
                <Link href={fr ? '/fr/work/interviewiq' : '/work/interviewiq'} className={SHIP_ITEM}>
                  <span className={SHIP_NAME}>InterviewIQ.AI</span>
                  <span className={SHIP_STACK}>React · Gemini &amp; Groq</span>
                </Link>
              </li>
              <li>
                <Link href={fr ? '/fr/work/kisanpool' : '/work/kisanpool'} className={SHIP_ITEM}>
                  <span className={SHIP_NAME}>KisanPool</span>
                  <span className={SHIP_STACK}>Expo · Socket.io · Hackathon ’26</span>
                </Link>
              </li>
              <li>
                <Link href={fr ? '/fr/work/vps-infra' : '/work/vps-infra'} className={SHIP_ITEM}>
                  <span className={SHIP_NAME}>VPS &amp; CI/CD</span>
                  <span className={SHIP_STACK}>Docker · Traefik · TLS</span>
                </Link>
              </li>
            </ul>
          </div>
        </section>

        <div
          className="grid grid-cols-[repeat(2,minmax(0,1fr))] gap-[16px] mb-[48px] max-[760px]:grid-cols-[minmax(0,1fr)]"
          data-reveal-stagger
        >
          <section className={CARD}>
            <h2 className={CARD_H2}>{fr ? 'Expérience & réalisations' : 'Experience & achievements'}</h2>
            <div>
              <div>
                <div className={TL_ROW}>
                  <div>
                    <strong className={TL_STRONG}>
                      {fr ? 'Développeur Full-Stack Freelance' : 'Freelance Full-Stack Developer'}
                    </strong>
                    <p className={TL_DESC}>
                      {fr
                        ? 'Conception et mise en production de SSNLC.IN (Next.js, Express.js, MongoDB Atlas), d’une plateforme média Cloud Firestore et Cloudflare R2, et de services Linux VPS sous Docker et Traefik.'
                        : 'Built and deployed client web apps including SSNLC.IN (Next.js, Express.js, MongoDB Atlas), a Cloud Firestore and Cloudflare R2 media platform, and containerized Linux VPS setups with Docker and Traefik.'}
                    </p>
                  </div>
                  <div className={TL_RIGHT}>2024 – {fr ? 'Présent' : 'Present'}</div>
                </div>

                <div className={TL_ROW}>
                  <div>
                    <strong className={TL_STRONG}>
                      {fr
                        ? 'Smart Kopargaon Hackathon : Lauréat, Best Solution (Transportation & Mobility)'
                        : 'Smart Kopargaon Hackathon: Winner, Best Solution (Transportation & Mobility)'}
                    </strong>
                    <p className={TL_DESC}>
                      {fr
                        ? 'Conception de KisanPool, une application de transport partagé de produits agricoles (Expo, Express, Socket.io, MongoDB) qui associe les agriculteurs à des véhicules vérifiés.'
                        : 'Built KisanPool, a shared produce transport app (Expo, Express, Socket.io, MongoDB) that matches farmers with verified vehicles.'}
                    </p>
                  </div>
                  <div className={TL_RIGHT}>2026</div>
                </div>
              </div>
            </div>
          </section>

          <section className={CARD}>
            <h2 className={CARD_H2}>{fr ? 'Formation' : 'Education'}</h2>
            <div>
              <div>
                <div className={TL_ROW}>
                  <div>
                    <strong className={TL_STRONG}>B.E. Computer Engineering</strong>
                    <p className={TL_DESC}>Savitribai Phule Pune University (SPPU), Pune</p>
                  </div>
                  <div className={TL_RIGHT}>{fr ? 'En cours' : 'Pursuing'}</div>
                </div>

                <div className={TL_ROW}>
                  <div>
                    <strong className={TL_STRONG}>Diploma in Computer Engineering</strong>
                    <p className={TL_DESC}>Maharashtra State Board of Technical Education (MSBTE)</p>
                  </div>
                  <div className={TL_RIGHT}>83.20%</div>
                </div>
              </div>
            </div>
          </section>
        </div>

        <section className="split">
          <h2>{fr ? 'Compétences techniques' : 'Technical skills'}</h2>
          <div>
            <dl className="m-0">
              <div className={STACK_ROW}>
                <dt className={ID_DT}>Frontend</dt>
                <dd className={ID_DD}>
                  React.js, Next.js, TypeScript, JavaScript (ES6+), Vite, Tailwind CSS, React Native (Expo)
                </dd>
              </div>
              <div className={STACK_ROW}>
                <dt className={ID_DT}>Backend</dt>
                <dd className={ID_DD}>Node.js, Express.js, Python, FastAPI, REST APIs, OAuth, JWT</dd>
              </div>
              <div className={STACK_ROW}>
                <dt className={ID_DT}>{fr ? 'Bases de données' : 'Databases'}</dt>
                <dd className={ID_DD}>PostgreSQL, MongoDB, MySQL, Supabase, Prisma ORM, Cloud Firestore</dd>
              </div>
              <div className={STACK_ROW}>
                <dt className={ID_DT}>DevOps &amp; Cloud</dt>
                <dd className={ID_DD}>
                  Docker, Docker Compose, Linux, GitHub Actions CI/CD, Traefik, Caddy, Cloudflare R2, Vercel
                </dd>
              </div>
              <div className={STACK_ROW}>
                <dt className={ID_DT}>{fr ? 'IA & Automatisation' : 'AI & Automation'}</dt>
                <dd className={ID_DD}>Google Gemini API, Groq API, PDF parsing pipelines, structured prompt workflows</dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="split">
          <h2>{fr ? 'Contact & liens' : 'Contact & links'}</h2>
          <div>
            <dl className="m-0">
              <div className={STACK_ROW}>
                <dt className={ID_DT}>Email</dt>
                <dd className={ID_DD}>
                  <a href="mailto:lokeshmendke2003@gmail.com" className={INLINE_LINK}>
                    lokeshmendke2003@gmail.com
                  </a>
                </dd>
              </div>
              <div className={STACK_ROW}>
                <dt className={ID_DT}>GitHub</dt>
                <dd className={ID_DD}>
                  <a href="https://github.com/lokeshnix" target="_blank" rel="noopener noreferrer" className={INLINE_LINK}>
                    github.com/lokeshnix
                  </a>
                </dd>
              </div>
              <div className={STACK_ROW}>
                <dt className={ID_DT}>LinkedIn</dt>
                <dd className={ID_DD}>
                  <a
                    href="https://www.linkedin.com/in/abhay-jadhav-56a623309"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={INLINE_LINK}
                  >
                    linkedin.com/in/abhay-jadhav-56a623309
                  </a>
                </dd>
              </div>
            </dl>
          </div>
        </section>

        <section className="split">
          <h2>{fr ? 'Base' : 'Based in'}</h2>
          <div className="relative overflow-hidden [border:var(--hairline)] rounded-card aspect-[720/410]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/pune-map.webp"
              alt={fr ? 'Carte de Pune, Maharashtra, Inde' : 'Map of Pune, Maharashtra, India'}
              className="block w-full h-full object-cover"
              width={720}
              height={410}
              decoding="async"
            />
            <span
              className="absolute top-1/2 left-1/2 w-[12px] h-[12px] m-[-6px] [border:2px_solid_var(--color-bg)] rounded-full bg-accent shadow-[0_0_0_6px_var(--color-phosphor-22)]"
              aria-hidden="true"
            />
          </div>
        </section>

        <SiteFooter locale={locale} />
      </main>
      <SiteDock locale={locale} activeTab="about" />
    </div>
  )
}
