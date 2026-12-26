import { Controller, Get, Header, Module } from '@nestjs/common'

@Controller('health')
export class HealthController {
  @Get()
  @Header('cache-control', 'no-store')
  check() {
    return { status: 'ok', uptime: Math.round(process.uptime()) }
  }
}

@Module({ controllers: [HealthController] })
export class HealthModule {}
