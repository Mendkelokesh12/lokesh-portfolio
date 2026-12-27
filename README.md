# Lokesh Mendake — Portfolio

Personal portfolio and engineering showcase for **Lokesh Mendake** (Full-Stack Developer, Nagpur, India).

It is a monorepo with a **Next.js** frontend, a **NestJS** API, and a shared package for content and logic used by both.

```
apps/
  web/       Next.js 16 (App Router, React 19, Tailwind v4): bilingual SSG site, sitemap, /artwork SVGs
  api/       NestJS 11: /api/chat (Gemini), /api/gh-status, /api/gh-contributions, /api/audit (Resend), /api/health
packages/
  shared/    Framework-agnostic content (data), SEO/JSON-LD builders, SVG artwork, GitHub parsers, rate limiter, audit validation
legacy/      The previous Nuxt 3 app, kept read-only as a reference during the migration
```

## Highlights

- **Bilingual (EN / FR):** English at `/…`, French at `/fr/…`. A single `app/[locale]` tree; `apps/web/proxy.ts` rewrites unprefixed URLs to `/en/…` internally.
- **Static by default:** every page, `sitemap.xml` and all `/artwork/*.svg` files are prerendered at build time.
- **AI Portfolio Assistant:** `POST /api/chat` in NestJS, backed by Gemini, with a per-IP sliding-window rate limit.
- **Free audit form:** `POST /api/audit` in NestJS. It validates with the same rules as the form (`packages/shared`), uses a honeypot and a 3-per-10-min rate limit, and sends mail through Resend.
- **SEO:** canonical and hreflang links, OpenGraph and Twitter tags, JSON-LD `@graph` on every page, `robots.txt`, `llms.txt`, and `@vercel/analytics`.

## Routes

| Section | English | French |
| --- | --- | --- |
| Home | `/` | `/fr` |
| Works | `/work`, `/work/[slug]` | `/fr/work`, `/fr/work/[slug]` |
| Services | `/services` | `/fr/services` |
| About | `/about` | `/fr/about` |
| Writings | `/writings`, `/writings/[slug]` | `/fr/writings`, `/fr/writings/[slug]` |
| Audit | `/audit` | `/fr/audit` |

API (NestJS, global prefix `/api`): `POST /chat`, `GET /gh-status`, `GET /gh-contributions`, `POST /audit`, `GET /health`.

## Local development

Requires Node.js 20.19+ and npm 10+.

```bash
npm install
cp apps/web/.env.example apps/web/.env.local
cp apps/api/.env.example apps/api/.env      # add GEMINI_API, RESEND_API_KEY, ...
npm run dev                                 # shared (watch) + web on :3000 + api on :4000
```

The browser only ever calls same-origin `/api/*`. Next.js rewrites those calls to `API_URL` (default `http://localhost:4000`).

## Scripts (root)

- `npm run dev`: run everything in watch mode through Turborepo
- `npm run build`: build `packages/shared`, then `apps/web` and `apps/api`
- `npm test`: shared unit tests, web tests (`node --test`) and API unit + e2e tests (Jest + Supertest)
- `npm run typecheck`: TypeScript across all workspaces

## Environment variables

| App | Variable | Purpose |
| --- | --- | --- |
| web | `API_URL` | Base URL of the NestJS API, used by the `/api/*` rewrite |
| web | `NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION`, `NEXT_PUBLIC_BING_SITE_VERIFICATION` | Optional search console tokens |
| api | `GEMINI_API`, `GEMINI_MODEL` | Chat assistant. Without a key, chat answers 503 |
| api | `GITHUB_TOKEN` | Optional; raises GitHub rate limits |
| api | `RESEND_API_KEY`, `RESEND_FROM`, `AUDIT_RECIPIENT` | Audit form email delivery |
| api | `TRUST_PROXY`, `TRUSTED_PROXY_HOPS`, `CLIENT_IP_HEADER` | Client IP detection behind proxies (rate limits) |
| api | `WEB_ORIGIN` | CORS allow-list; only needed if browsers call the API host directly |

## Deployment: Vercel (web) + separate API host

**Frontend on Vercel:** import the repo and set **Root Directory = `apps/web`**. `apps/web/vercel.json` builds through Turborepo (so `packages/shared` is built first) and skips deploys that don't touch the web app (`turbo-ignore`). Set `API_URL=https://<your-api-host>`.

**API on any Docker host** (Render, Railway, Fly.io, or a VPS with Dokploy):

```bash
docker build -f apps/api/Dockerfile -t portfolio-api .     # build context = repo root
docker run -p 4000:4000 --env-file apps/api/.env portfolio-api
```

`render.yaml` is a ready-made Render blueprint. Use `GET /api/health` as the health check. Requests arrive through `Vercel rewrite → host proxy → Nest`, so set `TRUST_PROXY=true` and `TRUSTED_PROXY_HOPS=2` (or whatever matches your host) so rate limits key on the real visitor IP.

> The rate limiter and GitHub caches are in memory, which is fine for a single API instance. Move them to Redis before scaling out.
