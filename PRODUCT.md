# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Primary audience (dual):** Founders/freelance clients looking to hire for end-to-end web, AI, or infrastructure builds and technical audits, alongside hiring managers and engineering recruiters evaluating full-time or internship full-stack and DevOps capability. Freelance and audit inquiries lead primary conversion CTAs.

## Product Purpose

Lokesh Mendake's (`LOKESHNIX`) personal engineering portfolio (`https://lokesh-portfolio-pi-seven.vercel.app/`). It demonstrates full-stack web, API, AI integration, and Windows VPS infrastructure engineering through case studies, technical writing, a developer dossier, a services breakdown, and live interactive software—converting visits into project inquiries, free system audit requests, or direct outreach via email, LinkedIn, and GitHub.

## Positioning

Instead of presenting a static resume, the portfolio proves engineering craft live inside the browser: interactive visuals (`DotMoon` hero canvas), a halftone portrait & real Pune map (`/about`), an interactive `Ask` concierge backed by a server-side LLM endpoint (`apps/api/src/chat` (NestJS `POST /api/chat`)), and a structured free Web & System Audit intake (`/audit`).

## Operating Context

- **Evaluation & Hiring:** Recruiters and clients inspect project architecture across desktop and mobile viewports (`360px`–desktop), verify real repositories on GitHub (`github.com/lokeshnix`), and contact directly (`lokeshmendke2003@gmail.com` or LinkedIn).
- **Pre-Engagement Audit Workflow:** Prospective clients use `/audit` to submit a target URL/scope and generate a structured audit request (NestJS `POST /api/audit` delivered via Resend, with the `apps/web/lib/auditEmail.mjs` mail draft and clipboard fallback).
- **Agentic & Search Discovery:** Machine-readable discovery is exposed via `apps/web/public/llms.txt` and `apps/web/public/robots.txt`, alongside prerendered English and French routes.
- **Location & Timezone:** Operated from Nagpur, India (`IST`, `UTC+5:30`).

## Capabilities and Constraints

- **Core Routes:** `/` (Home & case studies), `/about` (Recruiter profile, halftone portrait & Pune map), `/services` (Web/API, AI integrations, Windows VPS DevOps), `/audit` (Free Web & System Audit intake), `/writings` & `/writings/[slug]` (Engineering essays), plus French translations under `/fr/*`.
- **Interactive Concierge (`Ask`):** Uses `apps/api/src/chat` (NestJS `POST /api/chat`) with `GEMINI_API` kept strictly in the NestJS API (verified absent from the Next.js client bundle by `apps/web/tests/optimization.test.mjs`).
- **Factual Integrity Constraint:** Future updates must maintain strict factual accuracy—never invent client names, testimonials, metrics, awards, or unverified claims.
- **Automated Regression Suite:** Changes must satisfy `npm test` (shared + web `node --test` suites, including `design-spec`, `dossier-and-radio`, `flows`, `format-answer`, `seo` and `optimization` build verification, plus NestJS Jest unit/e2e tests).

## Brand Commitments

- **Identity:** Lokesh Mendake (`L. MENDAKE` / `LOKESHNIX`), Full-Stack Developer & B.Tech graduate (Artificial Intelligence & Data Science) based in Nagpur, IN.
- **Real Voice & Copy:** Concise, technical, practitioner-led copy backed by observable shipped projects and real infrastructure details (`packages/shared/src/data/home.ts`, `writings.ts`, `audit.ts`).
- **Authentic Assets:** Real halftone portrait derived from Lokesh's headshot (`apps/web/lib/portraitData.mjs`), deterministic pre-rendered SVG artwork catalog (`packages/shared/src/artworkCatalog.ts` / `svgArtwork.ts`, prerendered by `apps/web/app/artwork/[file]/route.ts`), and real external profile links (`github.com/lokeshnix`, `linkedin.com/in/lokesh-mendake-1020a226b`, `lokeshmendke2003@gmail.com`).

## Evidence on Hand

- **Selected Case Studies (`packages/shared/src/data/home.ts`):**
  - `mossmed-ai` — MOSSMED-AI.COM / HealthBook AI multi-portal healthcare platform (Next.js 16, 10 NestJS microservices, PostgreSQL 16 on AWS RDS, Terraform-managed AWS Fargate).
  - `moss-ai-mapper` — MOSS-AI-MAPPER.COM / MOSS AI Data Migration Studio (React, TypeScript, Tailwind CSS, NestJS, Python LangGraph, OpenAI LLM API, PostgreSQL, AWS S3).
  - `dermatological-ai` — Dermatological-Detection-AI educational skin-image classification prototype (Python, Flask, TensorFlow/Keras VGG19, Pillow, NumPy, Bootstrap 5.3.2; 9 categories, not a medical diagnostic tool).
- **Engineering Essays (`packages/shared/src/data/writings.ts`):** `words-about-ai` and `portfolio-update`.
- **Absences not to fabricate:** Unconfirmed client testimonials, unmeasured conversion/uptime percentages, or unnamed enterprise logos.

## Product Principles

1. **Proof through live software:** Let working interactive surfaces, real code links, and concrete architecture notes establish credibility ahead of marketing claims.
2. **Audit-led conversion:** Make requesting a focused technical audit or starting a direct conversation effortless across desktop and mobile without diluting hiring evaluation paths.
3. **Strict factual honesty:** Represent only real projects, shipped stacks, verified credentials, and measured system behavior.
4. **Zero-leak production discipline:** Keep credentials server-side, assets pre-rendered/optimized, and regression tests green before shipping.

## Accessibility & Inclusion

- Motion-sensitive support via `prefers-reduced-motion` guards in `DotMoon.vue`, `HomeView.vue`, `AboutView.vue`, `SiteDock.vue`, and `apps/web/app/globals.css`, paired with semantic HTML landmarks, ARIA labels on interactive canvases/controls, and multi-viewport mobile legibility (`>= 360px`).
