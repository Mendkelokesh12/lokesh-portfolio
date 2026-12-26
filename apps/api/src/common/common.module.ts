import { Global, Module } from '@nestjs/common'
import { ClientIpService } from './client-ip.service'
import { RateLimitGuard } from './rate-limit.guard'

@Global()
@Module({
  providers: [ClientIpService, RateLimitGuard],
  exports: [ClientIpService, RateLimitGuard],
})
export class CommonModule {}
