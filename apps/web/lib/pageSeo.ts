// Per-page SEO input (title, description, canonical/hreflang paths, JSON-LD), moved
// out of the Nuxt pages/*.vue files. Consumed by app/[locale]/**/page.tsx through
// lib/seo.tsx (`buildMetadata` + `<JsonLd>`).
import {
  buildArticleSchema,
  buildBreadcrumbSchema,
  buildCollectionSchema,
  buildFaqSchema,
  buildHowToSchema,
  buildPersonSchema,
  buildProfessionalServiceSchema,
  buildProfilePageSchema,
  buildProjectSchema,
  buildWebsiteSchema,
  CASE_STUDIES,
  getAllLocalizedProjects,
  getLocalizedProject,
  getWritings,
  type Locale,
  type SeoHeadInput,
  SERVICES_COPY,
  toAbsoluteUrl,
} from '@portfolio/shared'

export const LOCALES = ['en', 'fr'] as const satisfies readonly Locale[]

export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value)
}

/** '' for English (served at the root), '/fr' for French. */
export function localeBase(locale: Locale): string {
  return locale === 'fr' ? '/fr' : ''
}

function localePath(locale: Locale, path: string): string {
  if (locale === 'en') return path || '/'
  return path === '/' || path === '' ? '/fr' : `/fr${path}`
}

const HOME_LABEL = { en: 'Home', fr: 'Accueil' } as const

export function homeSeo(locale: Locale): SeoHeadInput {
  return {
    locale,
    path: localePath(locale, '/'),
    alternateEnPath: '/',
    alternateFrPath: '/fr',
    title: locale === 'fr'
      ? 'Lokesh Mendake — Développeur Full-Stack à Nagpur, Inde'
      : 'Lokesh Mendake — Full-Stack Developer in Nagpur, India',
    description: locale === 'fr'
      ? 'Lokesh Mendake, développeur Full-Stack à Nagpur : applications web, intégrations IA et infrastructure Docker sur VPS. Voir ses projets ou demander un audit.'
      : 'Lokesh Mendake is a Full-Stack Developer in Nagpur, India building web apps, AI integrations and Docker VPS infrastructure. See his work or get a free audit.',
    schemas: [buildPersonSchema(locale), buildWebsiteSchema(locale)],
  }
}

export function aboutSeo(locale: Locale): SeoHeadInput {
  const path = localePath(locale, '/about')
  return {
    locale,
    path,
    alternateEnPath: '/about',
    alternateFrPath: '/fr/about',
    ogType: 'profile',
    title: locale === 'fr'
      ? 'À propos de Lokesh Mendake — Développeur Full-Stack'
      : 'About Lokesh Mendake — Full-Stack Developer, Nagpur',
    description: locale === 'fr'
      ? 'Développeur Full-Stack diplômé B.Tech en IA & Data Science à Nagpur, spécialisé en React, Next.js, Node.js, FastAPI et Docker. Voir son parcours.'
      : 'Full-Stack Developer and B.Tech graduate in AI & Data Science in Nagpur specializing in React, Next.js, Node.js, FastAPI and Docker. Read his background.',
    schemas: [
      buildProfilePageSchema(locale),
      buildPersonSchema(locale),
      buildBreadcrumbSchema(path, [
        { name: HOME_LABEL[locale], path: localePath(locale, '/') },
        { name: locale === 'fr' ? 'À propos' : 'About', path },
      ]),
    ],
  }
}

export function servicesSeo(locale: Locale): SeoHeadInput {
  const path = localePath(locale, '/services')
  const copy = SERVICES_COPY[locale]
  return {
    locale,
    path,
    alternateEnPath: '/services',
    alternateFrPath: '/fr/services',
    title: locale === 'fr'
      ? 'Services Full-Stack, IA & DevOps | Lokesh Mendake'
      : 'Full-Stack, AI & DevOps Services | Lokesh Mendake',
    description: locale === 'fr'
      ? 'Développement full-stack, intégrations IA Gemini et Groq et déploiement Docker sur VPS par Lokesh Mendake. Voir la méthode, la FAQ et demander un audit.'
      : 'Full-stack web development, Gemini and Groq AI integrations and Docker VPS deployment by Lokesh Mendake. See the process and FAQ, then request a free audit.',
    schemas: [
      buildProfessionalServiceSchema(locale),
      buildPersonSchema(locale),
      buildHowToSchema(locale, path, copy.processName, copy.processDescription, copy.processSteps),
      buildFaqSchema(locale, path, copy.faqs),
      buildBreadcrumbSchema(path, [
        { name: HOME_LABEL[locale], path: localePath(locale, '/') },
        { name: 'Services', path },
      ]),
    ],
  }
}

export function auditSeo(locale: Locale): SeoHeadInput {
  const path = localePath(locale, '/audit')
  return {
    locale,
    path,
    alternateEnPath: '/audit',
    alternateFrPath: '/fr/audit',
    title: locale === 'fr' ? 'Audit web & système gratuit | Lokesh Mendake' : 'Free Web & System Audit | Lokesh Mendake',
    description: locale === 'fr'
      ? 'Demandez un audit gratuit de votre application web ou API REST : performances, authentification, en-têtes CORS/CSP et cache. Envoyez votre URL.'
      : 'Request a free audit of your web app or REST API covering performance, auth, CORS/CSP headers and caching. Send your URL to get specific fixes.',
    schemas: [
      {
        '@type': 'ContactPage',
        '@id': `${toAbsoluteUrl(path)}#contact`,
        url: toAbsoluteUrl(path),
        name: locale === 'fr' ? 'Audit Web & Système Gratuit — Lokesh Mendake' : 'Free Web & System Audit — Lokesh Mendake',
        inLanguage: locale === 'fr' ? 'fr-FR' : 'en-US',
        mainEntity: { '@id': 'https://lokesh-portfolio-pi-seven.vercel.app/#person' },
      },
      buildPersonSchema(locale),
      buildBreadcrumbSchema(path, [
        { name: HOME_LABEL[locale], path: localePath(locale, '/') },
        { name: locale === 'fr' ? 'Audit gratuit' : 'Free audit', path },
      ]),
    ],
  }
}

export function workListSeo(locale: Locale): SeoHeadInput {
  const path = localePath(locale, '/work')
  const title = locale === 'fr' ? 'Projets & Études de cas — Lokesh Mendake' : 'Projects & Case Studies — Lokesh Mendake'
  const description = locale === 'fr'
    ? 'Études de cas de Lokesh Mendake : MOSSMED-AI.COM (HealthBook AI), MOSS-AI-MAPPER.COM et Dermatological-Detection-AI. Voir les projets et leur stack.'
    : 'Case studies by Lokesh Mendake: MOSSMED-AI.COM (HealthBook AI), MOSS-AI-MAPPER.COM, and Dermatological-Detection-AI. Browse the projects and stacks.'
  const projects = getAllLocalizedProjects(locale)
  return {
    locale,
    path,
    alternateEnPath: '/work',
    alternateFrPath: '/fr/work',
    title,
    description,
    schemas: [
      buildCollectionSchema(
        locale,
        path,
        title,
        description,
        projects.map((p) => ({ name: p.name, path: `${path}/${p.slug}` })),
      ),
      buildBreadcrumbSchema(path, [
        { name: HOME_LABEL[locale], path: localePath(locale, '/') },
        { name: locale === 'fr' ? 'Projets' : 'Projects', path },
      ]),
    ],
  }
}

export function isProjectSlug(slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(CASE_STUDIES, slug)
}

export function workDetailSeo(locale: Locale, slug: string): SeoHeadInput {
  const study = getLocalizedProject(slug, locale)
  const listPath = localePath(locale, '/work')
  const path = `${listPath}/${study.slug}`
  return {
    locale,
    path,
    alternateEnPath: `/work/${study.slug}`,
    alternateFrPath: `/fr/work/${study.slug}`,
    title: study.seoTitle,
    description: study.seoDescription,
    schemas: [
      buildProjectSchema(study, locale, path),
      buildPersonSchema(locale),
      buildBreadcrumbSchema(path, [
        { name: HOME_LABEL[locale], path: localePath(locale, '/') },
        { name: locale === 'fr' ? 'Projets' : 'Projects', path: listPath },
        { name: study.name, path },
      ]),
    ],
  }
}

export function writingsListSeo(locale: Locale): SeoHeadInput {
  const path = localePath(locale, '/writings')
  const list = Object.values(getWritings(locale))
  const title = locale === 'fr'
    ? 'Notes d’ingénierie — IA, Full-Stack & DevOps'
    : 'Engineering Writings — AI, Full-Stack & DevOps'
  const description = locale === 'fr'
    ? 'Notes d’ingénierie de Lokesh Mendake sur les backends Gemini et Groq, les apps Next.js et Express et l’hébergement Docker sur VPS. Lire les notes.'
    : 'Engineering notes by Lokesh Mendake on Gemini and Groq backends, Next.js and Express apps, and Docker VPS hosting. Read the latest notes.'
  return {
    locale,
    path,
    alternateEnPath: '/writings',
    alternateFrPath: '/fr/writings',
    title,
    description,
    schemas: [
      buildCollectionSchema(
        locale,
        path,
        title,
        description,
        list.map((item) => ({ name: item.title, path: `${path}/${item.slug}` })),
      ),
      buildBreadcrumbSchema(path, [
        { name: HOME_LABEL[locale], path: localePath(locale, '/') },
        { name: locale === 'fr' ? 'Notes' : 'Writings', path },
      ]),
    ],
  }
}

const ARTICLE_SEO: Record<Locale, Record<string, { title: string; description: string }>> = {
  en: {
    'words-about-ai': {
      title: 'AI Integrations & Backend Craft — Lokesh Mendake',
      description:
        'How MOSS-AI-MAPPER.COM pairs Python LangGraph and OpenAI with strict validation, NestJS, PostgreSQL and AWS S3. Read the engineering notes.',
    },
    'portfolio-update': {
      title: 'Shipping for Production: Next.js & VPS | Lokesh Mendake',
      description:
        'Notes from Nagpur on shipping MOSSMED-AI.COM, Dermatological-Detection-AI, Firestore with Cloudflare R2, and Docker with Traefik. Read the full write-up.',
    },
  },
  fr: {
    'words-about-ai': {
      title: 'L’IA et le savoir-faire backend — Lokesh Mendake',
      description:
        'Comment MOSS-AI-MAPPER.COM associe Python LangGraph et OpenAI à une validation stricte, NestJS, PostgreSQL et AWS S3. Lire les notes d’ingénierie.',
    },
    'portfolio-update': {
      title: 'Livrer en production : Next.js & VPS | Lokesh Mendake',
      description:
        'Retours de Nagpur sur MOSSMED-AI.COM, Dermatological-Detection-AI, Firestore avec Cloudflare R2 et Docker derrière Traefik. Lire l’article complet.',
    },
  },
}

export function isWritingSlug(locale: Locale, slug: string): boolean {
  return Object.prototype.hasOwnProperty.call(getWritings(locale), slug)
}

export function writingDetailSeo(locale: Locale, slug: string): SeoHeadInput {
  const article = getWritings(locale)[slug]
  const listPath = localePath(locale, '/writings')
  const path = `${listPath}/${article.slug}`
  const seo = ARTICLE_SEO[locale][article.slug] || {
    title: `${article.title} — Lokesh Mendake`,
    description: article.intro[0],
  }
  return {
    locale,
    path,
    alternateEnPath: `/writings/${article.slug}`,
    alternateFrPath: `/fr/writings/${article.slug}`,
    ogType: 'article',
    title: seo.title,
    description: seo.description,
    schemas: [
      buildArticleSchema(article, locale, path, seo.description),
      buildPersonSchema(locale),
      buildBreadcrumbSchema(path, [
        { name: HOME_LABEL[locale], path: localePath(locale, '/') },
        { name: locale === 'fr' ? 'Notes' : 'Writings', path: listPath },
        { name: article.title, path },
      ]),
    ],
  }
}
