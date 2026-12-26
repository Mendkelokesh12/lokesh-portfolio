import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Resend } from 'resend'
import type { AppEnv } from '../../config/env.validation'
import type { AuditMail, MailTransport } from './mail-transport'

/** Sends audit requests through Resend (https://resend.com). Needs a verified sending domain. */
@Injectable()
export class ResendMailTransport implements MailTransport {
  readonly name = 'resend'
  private client: Resend | null = null

  constructor(private readonly config: ConfigService<AppEnv, true>) {}

  isConfigured(): boolean {
    return Boolean(this.config.get('RESEND_API_KEY', { infer: true }) && this.config.get('RESEND_FROM', { infer: true }))
  }

  async send(mail: AuditMail): Promise<void> {
    this.client ??= new Resend(this.config.get('RESEND_API_KEY', { infer: true }))
    const { error } = await this.client.emails.send({
      from: this.config.get('RESEND_FROM', { infer: true }),
      to: [mail.to],
      replyTo: mail.replyTo,
      subject: mail.subject,
      text: mail.text,
    })
    if (error) {
      throw new Error(`Resend rejected the message: ${error.name ?? 'error'} ${error.message ?? ''}`.trim())
    }
  }
}
