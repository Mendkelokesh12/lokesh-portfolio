import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { getClientIp } from '@portfolio/shared'
import type { Request } from 'express'
import type { AppEnv } from '../config/env.validation'

@Injectable()
export class ClientIpService {
  constructor(private readonly config: ConfigService<AppEnv, true>) {}

  resolve(req: Request): string {
    return getClientIp(req.headers, req.socket?.remoteAddress, {
      preferHeader: this.config.get('CLIENT_IP_HEADER', { infer: true }) || undefined,
      trustedHops: this.config.get('TRUSTED_PROXY_HOPS', { infer: true }),
    })
  }
}
