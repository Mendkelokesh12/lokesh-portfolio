'use client'

import { type FormEvent, useId, useMemo, useState } from 'react'
import {
  AUDIT_RECIPIENT,
  buildAuditSubject,
  DOCK_META,
  EMAIL_RE,
  isValidUrl,
  type Locale,
  normalizeUrl,
} from '@portfolio/shared'
import { apiFetch } from '@/lib/api'
import { createAuditEmailHref } from '@/lib/auditEmail.mjs'

export interface ConnectFormPayload {
  name: string
  email: string
  message: string
  url: string
}

export interface FreeAuditFormProps {
  locale?: Locale
  recipient?: string
  onSubmit?: (payload: ConnectFormPayload) => Promise<void> | void
}

const INPUT_BASE =
  'w-full min-h-[44px] px-[14px] py-[10px] border border-solid rounded-sm bg-surface-input text-text-primary [font:inherit] text-[16px] focus-visible:outline-offset-0'

const BTN_BASE =
  'inline-flex items-center justify-center min-h-[46px] px-[20px] border border-solid rounded-full font-medium cursor-pointer no-underline [transition:transform_var(--duration-press)_var(--ease-out)] active:scale-[var(--scale-press)]'

const BTN_PRIMARY = `${BTN_BASE} [background:linear-gradient(#fafafa,#d9ecff)] border-phosphor-55 [box-shadow:var(--glow-shadow)] text-bg disabled:opacity-60 disabled:cursor-default`

const BTN_GHOST = `${BTN_BASE} border-border-glass bg-transparent text-text-primary`

export default function FreeAuditForm({
  locale = 'en',
  recipient = AUDIT_RECIPIENT,
  onSubmit,
}: FreeAuditFormProps) {
  const uid = useId()
  const contact = DOCK_META[locale]

  const copy = useMemo(() => {
    if (locale === 'fr') {
      return {
        eyebrow: 'Contact',
        heading: 'Travaillons ensemble.',
        subtext:
          'Besoin d’une application web full-stack, d’une intégration IA ou d’aide en infrastructure ? Envoyez-moi un message et je vous répondrai rapidement.',
        nameLabel: 'Nom',
        namePlaceholder: 'Votre nom',
        emailLabel: 'Email',
        emailPlaceholder: 'vous@exemple.com',
        messageLabel: 'Message',
        messagePlaceholder: 'Décrivez brièvement votre projet, vos délais ou votre besoin.',
        urlLabel: 'Site web ou URL du projet',
        urlPlaceholder: 'https://yourapp.com (optionnel)',
        submit: 'Envoyer le message',
        submitting: 'Envoi en cours...',
        helper: 'Réponse directe sous 24 heures. Aucun spam.',
        successTitle: 'Message envoyé',
        successDesc: 'Message envoyé. Je vous répondrai très bientôt.',
        openEmail: 'Ouvrir dans la messagerie',
        reset: 'Envoyer un autre message',
        errName: 'Veuillez indiquer votre nom.',
        errEmailRequired: 'Veuillez indiquer votre adresse email.',
        errEmailInvalid: 'Veuillez saisir une adresse email valide.',
        errMessage: 'Veuillez saisir un court message.',
        errUrlInvalid: 'Veuillez saisir une URL valide (ex. https://yourapp.com).',
        errSubmit: 'Une erreur est survenue lors de l’envoi. Veuillez réessayer ou écrire à ',
      }
    }

    return {
      eyebrow: 'Connect',
      heading: 'Let’s work together.',
      subtext:
        'Need a full-stack web app, AI integration, or infrastructure help? Send a quick message and I’ll get back to you.',
      nameLabel: 'Name',
      namePlaceholder: 'Your name',
      emailLabel: 'Email',
      emailPlaceholder: 'you@example.com',
      messageLabel: 'Message',
      messagePlaceholder: 'Tell me briefly about your project, timeline, or what you need help with.',
      urlLabel: 'Website or Project URL',
      urlPlaceholder: 'https://yourapp.com (optional)',
      submit: 'Send Message',
      submitting: 'Sending...',
      helper: 'Direct reply within 24 hours. No spam.',
      successTitle: 'Message sent',
      successDesc: 'Message sent. I’ll get back to you soon.',
      openEmail: 'Open in email app',
      reset: 'Send another message',
      errName: 'Please enter your name.',
      errEmailRequired: 'Please enter your email address.',
      errEmailInvalid: 'Please enter a valid email address.',
      errMessage: 'Please enter a short message.',
      errUrlInvalid: 'Please enter a valid URL (e.g. https://yourapp.com).',
      errSubmit: 'Something went wrong while submitting. Please try again or email ',
    }
  }, [locale])

  const [form, setForm] = useState<ConnectFormPayload>({
    name: '',
    email: '',
    message: '',
    url: '',
  })

  const [touched, setTouched] = useState({
    name: false,
    email: false,
    message: false,
    url: false,
  })

  const [botcheck, setBotcheck] = useState(false)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isSubmitted, setIsSubmitted] = useState(false)
  const [submitError, setSubmitError] = useState('')
  const [errorMailtoHref, setErrorMailtoHref] = useState(`mailto:${recipient}`)
  const [mailtoFallbackHref, setMailtoFallbackHref] = useState('')

  const errors = useMemo(() => {
    const name = form.name.trim() ? '' : copy.errName

    const emailTrimmed = form.email.trim()
    let email = ''
    if (!emailTrimmed) {
      email = copy.errEmailRequired
    } else if (!EMAIL_RE.test(emailTrimmed)) {
      email = copy.errEmailInvalid
    }

    const message = form.message.trim() ? '' : copy.errMessage

    const urlTrimmed = form.url.trim()
    const url = urlTrimmed && !isValidUrl(urlTrimmed) ? copy.errUrlInvalid : ''

    return { name, email, message, url }
  }, [form, copy])

  const visibleErrors = {
    name: touched.name || submitAttempted ? errors.name : '',
    email: touched.email || submitAttempted ? errors.email : '',
    message: touched.message || submitAttempted ? errors.message : '',
    url: touched.url || submitAttempted ? errors.url : '',
  }

  const onBlur = (field: 'name' | 'email' | 'message') => {
    setTouched((prev) => ({ ...prev, [field]: true }))
  }

  const onUrlBlur = () => {
    setTouched((prev) => ({ ...prev, url: true }))
    setForm((prev) => (prev.url.trim() ? { ...prev, url: normalizeUrl(prev.url) } : prev))
  }

  const clearFormFields = () => {
    setForm({ name: '', email: '', message: '', url: '' })
    setBotcheck(false)
    setTouched({ name: false, email: false, message: false, url: false })
    setSubmitAttempted(false)
  }

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setSubmitAttempted(true)
    setSubmitError('')

    const normalizedUrl = form.url.trim() ? normalizeUrl(form.url) : ''
    if (form.url.trim() && normalizedUrl !== form.url) {
      setForm((prev) => ({ ...prev, url: normalizedUrl }))
    }

    const nameErr = form.name.trim() ? '' : copy.errName
    const emailTrimmed = form.email.trim()
    const emailErr = !emailTrimmed
      ? copy.errEmailRequired
      : !EMAIL_RE.test(emailTrimmed)
        ? copy.errEmailInvalid
        : ''
    const messageErr = form.message.trim() ? '' : copy.errMessage
    const urlErr = normalizedUrl && !isValidUrl(normalizedUrl) ? copy.errUrlInvalid : ''

    if (nameErr || emailErr || messageErr || urlErr) {
      return
    }

    const payload: ConnectFormPayload = {
      name: form.name.trim(),
      email: emailTrimmed,
      message: form.message.trim(),
      url: normalizedUrl,
    }

    const subject = buildAuditSubject(payload.name)
    const fallbackBody = [
      `${copy.nameLabel}: ${payload.name}`,
      `${copy.emailLabel}: ${payload.email}`,
      payload.url ? `${copy.urlLabel}: ${payload.url}` : '',
      `${copy.messageLabel}:\n${payload.message}`,
    ]
      .filter(Boolean)
      .join('\n')

    setIsSubmitting(true)
    try {
      if (onSubmit) {
        await onSubmit(payload)
        setMailtoFallbackHref('')
      } else {
        await apiFetch<{ ok: true }>('/api/audit', {
          json: {
            locale,
            name: payload.name,
            email: payload.email,
            message: payload.message,
            ...(payload.url ? { url: payload.url } : {}),
            botcheck,
          },
        })
        setMailtoFallbackHref('')
      }

      clearFormFields()
      setIsSubmitted(true)
    } catch {
      setErrorMailtoHref(
        createAuditEmailHref(recipient, subject, fallbackBody) || `mailto:${recipient}`,
      )
      setSubmitError(copy.errSubmit)
    } finally {
      setIsSubmitting(false)
    }
  }

  const resetForm = () => {
    clearFormFields()
    setIsSubmitted(false)
    setSubmitError('')
    setErrorMailtoHref(`mailto:${recipient}`)
    setMailtoFallbackHref('')
  }

  const isFr = locale === 'fr'

  return (
    <section className="relative" aria-labelledby="faf-heading">
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] items-start gap-[48px] pt-[clamp(40px,8vw,88px)] max-[860px]:grid-cols-[minmax(0,1fr)] max-[860px]:gap-[28px]">
        {/* Left column: copy */}
        <div>
          <p className="eyebrow">
            {copy.eyebrow} · {isFr ? 'Audit gratuit' : 'Free audit'}
          </p>
          <h1
            id="faf-heading"
            className="m-0 font-display text-[clamp(34px,5vw,56px)] leading-[1.05] tracking-[-0.03em]"
          >
            {copy.heading}
          </h1>
          <p className="m-0 mt-[20px] text-[17px] leading-[1.65]">{copy.subtext}</p>
          <p className="m-0 mt-[24px] inline-flex gap-[8px] rounded-full border border-solid border-phosphor-50 bg-phosphor-16 px-[16px] py-[8px] text-[13px] text-text-primary">
            <span aria-hidden="true">⚡</span> {copy.helper}
          </p>
          <h2 className="mt-[32px] mb-[8px] font-geist-mono text-[12px] tracking-[0.12em] uppercase text-text-muted">
            {isFr ? 'Coordonnées' : 'Contact details'}
          </h2>
          <ul className="m-0 list-none p-0 text-[14px]">
            <li className="flex min-h-[32px] flex-wrap items-center gap-[8px] text-text-primary">
              <span className="text-text-muted">Email</span>
              <a href={`mailto:${contact.emailValue}`} className="underline-offset-[3px]">
                {contact.emailValue}
              </a>
            </li>
            <li className="flex min-h-[32px] flex-wrap items-center gap-[8px] text-text-primary">
              <span className="text-text-muted">{contact.phoneLabel}</span>
              <a
                href={`tel:${contact.phoneValue.replace(/\s+/g, '')}`}
                className="underline-offset-[3px]"
              >
                {contact.phoneValue}
              </a>
            </li>
            <li className="flex min-h-[32px] flex-wrap items-center gap-[8px] text-text-primary">
              <span className="text-text-muted">GitHub</span>
              <a
                href={contact.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-[3px]"
              >
                {contact.githubValue}
              </a>
            </li>
            <li className="flex min-h-[32px] flex-wrap items-center gap-[8px] text-text-primary">
              <span className="text-text-muted">LinkedIn</span>
              <a
                href={contact.linkedinUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="underline-offset-[3px]"
              >
                {contact.linkedinValue}
              </a>
            </li>
            <li className="flex min-h-[32px] flex-wrap items-center gap-[8px] text-text-primary">
              <span className="text-text-muted">{isFr ? 'Lieu' : 'Location'}</span>
              Nagpur, IN · UTC+5:30
            </li>
          </ul>
        </div>

        {/* Right column: compact form card */}
        <div className="min-w-0 rounded-card border border-solid border-border-glass border-t-2 border-t-accent bg-surface-card p-[clamp(20px,4vw,32px)] shadow-[0_-8px_32px_var(--color-phosphor-16)] backdrop-blur-[10px]">
          {isSubmitted ? (
            <div className="text-center" role="status" aria-live="polite">
              <div className="text-[28px] text-status-success" aria-hidden="true">
                ✓
              </div>
              <h2>{copy.successTitle}</h2>
              <p className="[overflow-wrap:anywhere]">{copy.successDesc}</p>

              <div className="flex flex-wrap justify-center gap-[12px]">
                {mailtoFallbackHref && (
                  <a href={mailtoFallbackHref} className={BTN_PRIMARY}>
                    {copy.openEmail}
                  </a>
                )}
                <button type="button" className={BTN_GHOST} onClick={resetForm}>
                  {copy.reset}
                </button>
              </div>
            </div>
          ) : (
            <form className="flex flex-col gap-[16px]" noValidate onSubmit={handleSubmit}>
              <h2 className="m-0 text-[20px]">
                {isFr ? 'Demander un audit gratuit' : 'Request a free audit'}
              </h2>
              <input
                type="checkbox"
                name="botcheck"
                className="absolute -left-[9999px]"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                checked={botcheck}
                onChange={(e) => setBotcheck(e.target.checked)}
              />

              <div className="flex min-w-0 flex-col gap-[6px]">
                <label
                  htmlFor={`${uid}-name`}
                  className="flex justify-between gap-[8px] text-[13px] text-text-secondary"
                >
                  {copy.nameLabel}
                  <span className="mr-auto text-accent" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id={`${uid}-name`}
                  type="text"
                  name="name"
                  autoComplete="name"
                  className={`${INPUT_BASE} ${visibleErrors.name ? 'border-status-error' : 'border-border-glass'}`}
                  placeholder={copy.namePlaceholder}
                  aria-invalid={Boolean(visibleErrors.name)}
                  aria-describedby={visibleErrors.name ? `${uid}-name-err` : undefined}
                  required
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  onBlur={() => onBlur('name')}
                />
                {visibleErrors.name && (
                  <p
                    id={`${uid}-name-err`}
                    className="m-0 text-[13px] text-status-error"
                    role="alert"
                  >
                    {visibleErrors.name}
                  </p>
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-[6px]">
                <label
                  htmlFor={`${uid}-email`}
                  className="flex justify-between gap-[8px] text-[13px] text-text-secondary"
                >
                  {copy.emailLabel}
                  <span className="mr-auto text-accent" aria-hidden="true">
                    *
                  </span>
                </label>
                <input
                  id={`${uid}-email`}
                  type="email"
                  name="email"
                  autoComplete="email"
                  className={`${INPUT_BASE} ${visibleErrors.email ? 'border-status-error' : 'border-border-glass'}`}
                  placeholder={copy.emailPlaceholder}
                  aria-invalid={Boolean(visibleErrors.email)}
                  aria-describedby={visibleErrors.email ? `${uid}-email-err` : undefined}
                  required
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  onBlur={() => onBlur('email')}
                />
                {visibleErrors.email && (
                  <p
                    id={`${uid}-email-err`}
                    className="m-0 text-[13px] text-status-error"
                    role="alert"
                  >
                    {visibleErrors.email}
                  </p>
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-[6px]">
                <label
                  htmlFor={`${uid}-url`}
                  className="flex justify-between gap-[8px] text-[13px] text-text-secondary"
                >
                  {copy.urlLabel}
                </label>
                <input
                  id={`${uid}-url`}
                  type="url"
                  name="url"
                  inputMode="url"
                  className={`${INPUT_BASE} ${visibleErrors.url ? 'border-status-error' : 'border-border-glass'}`}
                  placeholder={copy.urlPlaceholder}
                  aria-invalid={Boolean(visibleErrors.url)}
                  aria-describedby={visibleErrors.url ? `${uid}-url-err` : undefined}
                  value={form.url}
                  onChange={(e) => setForm((prev) => ({ ...prev, url: e.target.value }))}
                  onBlur={onUrlBlur}
                />
                {visibleErrors.url && (
                  <p
                    id={`${uid}-url-err`}
                    className="m-0 text-[13px] text-status-error"
                    role="alert"
                  >
                    {visibleErrors.url}
                  </p>
                )}
              </div>

              <div className="flex min-w-0 flex-col gap-[6px]">
                <label
                  htmlFor={`${uid}-message`}
                  className="flex justify-between gap-[8px] text-[13px] text-text-secondary"
                >
                  {copy.messageLabel}
                  <span className="mr-auto text-accent" aria-hidden="true">
                    *
                  </span>
                </label>
                <textarea
                  id={`${uid}-message`}
                  name="message"
                  rows={3}
                  maxLength={2000}
                  className={`${INPUT_BASE} min-h-[112px] resize-y ${visibleErrors.message ? 'border-status-error' : 'border-border-glass'}`}
                  placeholder={copy.messagePlaceholder}
                  aria-invalid={Boolean(visibleErrors.message)}
                  aria-describedby={visibleErrors.message ? `${uid}-message-err` : undefined}
                  required
                  value={form.message}
                  onChange={(e) => setForm((prev) => ({ ...prev, message: e.target.value }))}
                  onBlur={() => onBlur('message')}
                />
                {visibleErrors.message && (
                  <p
                    id={`${uid}-message-err`}
                    className="m-0 text-[13px] text-status-error"
                    role="alert"
                  >
                    {visibleErrors.message}
                  </p>
                )}
              </div>

              {submitError && (
                <p className="m-0 text-[13px] text-status-error" role="alert">
                  {submitError}
                  <a href={errorMailtoHref} className="text-inherit">
                    {recipient}
                  </a>
                  .
                </p>
              )}

              <div className="flex flex-col gap-[10px]">
                <button
                  type="submit"
                  className={`${BTN_PRIMARY} w-full gap-[8px]`}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? copy.submitting : copy.submit} <span aria-hidden="true">→</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </section>
  )
}
