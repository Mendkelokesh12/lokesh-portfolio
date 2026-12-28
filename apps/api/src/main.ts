import 'reflect-metadata'
import { setDefaultResultOrder } from 'node:dns'
import { Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { NestFactory } from '@nestjs/core'
import type { NestExpressApplication } from '@nestjs/platform-express'
import { AppModule } from './app.module'
import { configureApp } from './app.setup'
import type { AppEnv } from './config/env.validation'

setDefaultResultOrder('ipv4first')

async function bootstrap() {
  // bodyParser is registered in configureApp with an explicit 16 KB limit.
  const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: false })
  configureApp(app)

  const config = app.get<ConfigService<AppEnv, true>>(ConfigService)
  const port = config.get('PORT', { infer: true })
  const host = config.get('HOST', { infer: true })
  await app.listen(port, host)
  Logger.log(`API listening on http://${host}:${port}/api`, 'Bootstrap')
}

void bootstrap()
