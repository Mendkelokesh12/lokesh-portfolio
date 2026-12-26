import type { INestApplication } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import type { NestExpressApplication } from '@nestjs/platform-express'
import helmet from 'helmet'
import type { AppEnv } from './config/env.validation'
import { HttpExceptionFilter } from './common/http-exception.filter'

function parseTrustProxy(raw: string): boolean | number | string {
  const value = raw.trim()
  if (!value) return false
  if (value === 'true') return true
  if (value === 'false') return false
  if (/^\d+$/.test(value)) return Number(value)
  return value
}

/** Shared by main.ts and the e2e tests so both run the exact same pipeline. */
export function configureApp(app: INestApplication): INestApplication {
  const config = app.get<ConfigService<AppEnv, true>>(ConfigService)
  const express = app as NestExpressApplication

  express.useBodyParser('json', { limit: '16kb' })
  express.set('trust proxy', parseTrustProxy(config.get('TRUST_PROXY', { infer: true })))
  express.disable('x-powered-by')

  app.use(helmet())
  app.setGlobalPrefix('api')
  app.useGlobalFilters(new HttpExceptionFilter())

  const origins = config
    .get('WEB_ORIGIN', { infer: true })
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean)
  if (origins.length > 0) {
    app.enableCors({ origin: origins, methods: ['GET', 'POST'], maxAge: 600 })
  }

  app.enableShutdownHooks()
  return app
}
