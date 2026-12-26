import { Body, Controller, HttpCode, Post, UseGuards } from '@nestjs/common'
import { RateLimit, RateLimitGuard } from '../common/rate-limit.guard'
import { strictValidationPipe } from '../common/validation'
import { AuditService } from './audit.service'
import { AuditRequestDto, auditValidationMessage } from './dto/audit-request.dto'

@Controller('audit')
export class AuditController {
  constructor(private readonly audit: AuditService) {}

  @Post()
  @HttpCode(200)
  @UseGuards(RateLimitGuard)
  @RateLimit({
    name: 'audit',
    windowMs: 10 * 60_000,
    maxRequests: 3,
    message: {
      en: 'Too many submissions. Please wait a few minutes or email directly.',
      fr: 'Trop d’envois. Patientez quelques minutes ou écrivez directement par e-mail.',
    },
  })
  submit(@Body(strictValidationPipe(auditValidationMessage)) body: AuditRequestDto) {
    return this.audit.submit(body)
  }
}
