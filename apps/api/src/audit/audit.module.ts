import { Module } from '@nestjs/common'
import { AuditController } from './audit.controller'
import { AuditService } from './audit.service'
import { MAIL_TRANSPORT } from './mail/mail-transport'
import { ResendMailTransport } from './mail/resend.transport'

@Module({
  controllers: [AuditController],
  providers: [
    AuditService,
    ResendMailTransport,
    { provide: MAIL_TRANSPORT, useExisting: ResendMailTransport },
  ],
})
export class AuditModule {}
