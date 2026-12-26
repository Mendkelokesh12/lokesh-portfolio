export interface AuditMail {
  to: string
  replyTo: string
  subject: string
  text: string
}

/** Delivery port for the audit form. Swap providers by binding another implementation. */
export interface MailTransport {
  readonly name: string
  isConfigured(): boolean
  send(mail: AuditMail): Promise<void>
}

export const MAIL_TRANSPORT = Symbol('MAIL_TRANSPORT')
