# NestJS API image. Build from the REPOSITORY ROOT so the shared workspace package is included:
#   docker build -f apps/api/Dockerfile -t portfolio-api .
#   docker run -p 4000:4000 --env-file apps/api/.env portfolio-api

# ---- deps + build -----------------------------------------------------------
FROM node:22-alpine AS builder
WORKDIR /repo

COPY package.json package-lock.json turbo.json tsconfig.base.json ./
COPY packages/shared/package.json packages/shared/
COPY apps/api/package.json apps/api/
# apps/web is not needed for the API; npm still validates the workspace list, so give it a manifest.
COPY apps/web/package.json apps/web/
RUN npm ci --workspace @portfolio/api --workspace @portfolio/shared --include-workspace-root --ignore-scripts

COPY packages/shared packages/shared
COPY apps/api apps/api
RUN npm run build --workspace @portfolio/shared \
  && npm run build --workspace @portfolio/api \
  && npm prune --omit=dev --workspace @portfolio/api --workspace @portfolio/shared --include-workspace-root

# ---- runtime ----------------------------------------------------------------
FROM node:22-alpine AS runner
WORKDIR /repo
ENV NODE_ENV=production \
    PORT=4000 \
    HOST=0.0.0.0

RUN addgroup -g 1001 -S nodejs && adduser -S nest -u 1001 -G nodejs

COPY --from=builder --chown=nest:nodejs /repo/node_modules ./node_modules
COPY --from=builder --chown=nest:nodejs /repo/packages/shared/package.json ./packages/shared/package.json
COPY --from=builder --chown=nest:nodejs /repo/packages/shared/dist ./packages/shared/dist
COPY --from=builder --chown=nest:nodejs /repo/apps/api/package.json ./apps/api/package.json
COPY --from=builder --chown=nest:nodejs /repo/apps/api/dist ./apps/api/dist

USER nest
WORKDIR /repo/apps/api
EXPOSE 4000
HEALTHCHECK --interval=30s --timeout=3s --start-period=10s CMD wget -qO- http://127.0.0.1:${PORT}/api/health || exit 1
CMD ["node", "dist/main.js"]
