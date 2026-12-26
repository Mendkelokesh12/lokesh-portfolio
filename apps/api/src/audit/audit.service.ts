import { HttpException, HttpStatus, Inject, Injectable, Logger } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { buildAuditSubject, normalizeUrl } from '@portfolio/shared'
import type { AppEnv } from '../config/env.validation'
import type { AuditRequestDto } from './dto/audit-request.dto'
import { MAIL_TRANSPORT, type MailTransport } from './mail/mail-transport'

const MESSAGES = {
  notConfigured: {
    en: 'The audit form is not configured yet. Please email directly.',
    fr: 'Le formulaire d’audit n’est pas encore configuré. Écrivez directement par e-mail.',
  },
  upstream: {
    en: 'The message could not be sent right now. Please try again or email directly.',
    fr: 'Le message n’a pas pu être envoyé. Réessayez ou écrivez directement par e-mail.',
  },
} as const

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name)

  constructor(
    @Inject(MAIL_TRANSPORT) private readonly transport: MailTransport,
    private readonly config: ConfigService<AppEnv, true>,
  ) {}

  async submit(body: AuditRequestDto): Promise<{ ok: true }> {
    // Honeypot: pretend success so bots learn nothing, send nothing.
    if (body.botcheck === true) {
      this.logger.warn('Audit honeypot triggered; dropping submission.')
      return { ok: true }
    }

    const locale = body.locale
    if (!this.transport.isConfigured()) {
      throw new HttpException(MESSAGES.notConfigured[locale], HttpStatus.SERVICE_UNAVAILABLE)
    }

    const url = body.url ? normalizeUrl(body.url) : ''
    const text = [
      `Name: ${body.name}`,
      `Email: ${body.email}`,
      url ? `URL: ${url}` : '',
      `Locale: ${locale}`,
      '',
      'Message:',
      body.message,
    ]
      .filter((line, index) => line !== '' || index === 4)
      .join('\n')

    try {
      await this.transport.send({
        to: this.config.get('AUDIT_RECIPIENT', { infer: true }),
        replyTo: body.email,
        subject: buildAuditSubject(body.name),
        text,
      })
    } catch (error) {
      this.logger.error(`Audit mail via ${this.transport.name} failed: ${error instanceof Error ? error.message : String(error)}`)
      throw new HttpException(MESSAGES.upstream[locale], HttpStatus.BAD_GATEWAY)
    }

    return { ok: true }
  }
}
