'use client'

import Link from 'next/link'
import {
  Fragment,
  useCallback,
  useEffect,
  useLayoutEffect,
  useReducer,
  useRef,
  useState,
  type CSSProperties,
  type FormEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react'
import { DOCK_META, type Locale } from '@portfolio/shared'
import { ApiError, apiFetch } from '@/lib/api'
import { copyText } from '@/lib/clipboard.mjs'
import { formatAnswer } from '@/lib/format-answer.mjs'
import { prefersReducedMotion } from '@/lib/motion'
import { chatReducer, INITIAL_CHAT_STATE, type ChatMessage } from './dock/chatReducer'
import styles from './dock/SiteDock.module.css'

type PillRect = { left: number; width: number }
type AnswerPart = { text: string; strong: boolean }
type AnswerBlock =
  | { type: 'heading' | 'paragraph'; parts: AnswerPart[] }
  | { type: 'list'; items: AnswerPart[][] }

type SwapView = 'row' | 'ask'
type SwapPhase = 'idle' | 'leaving' | 'entering-from' | 'entering'

let lastPillRect: PillRect | null = null

export interface SiteDockProps {
  locale: Locale
  activeTab?: 'home' | 'works' | 'about' | 'services' | 'notes' | 'contact' | 'none'
  intro?: boolean
}

function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ')
}

export default function SiteDock({ locale, activeTab, intro = false }: SiteDockProps) {
  const meta = DOCK_META[locale]

  const dockRef = useRef<HTMLDivElement>(null)
  const barRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const chatRef = useRef<HTMLDivElement>(null)

  const [pillVisible, setPillVisible] = useState(false)
  const [pillReady, setPillReady] = useState(false)
  const [pillStyle, setPillStyle] = useState<CSSProperties>({})
  const [contactOpen, setContactOpen] = useState(false)
  const [askOpen, setAskOpen] = useState(false)
  const [displayedView, setDisplayedView] = useState<SwapView>('row')
  const [swapPhase, setSwapPhase] = useState<SwapPhase>('idle')
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const [pointerPos, setPointerPos] = useState({ mx: 40, my: 22 })

  const [chat, dispatch] = useReducer(chatReducer, INITIAL_CHAT_STATE)

  const isMountedRef = useRef(true)
  const askOpenRef = useRef(askOpen)
  const contactOpenRef = useRef(contactOpen)
  const messagesRef = useRef<ChatMessage[]>(chat.messages)
  const isThinkingRef = useRef(chat.isThinking)
  const pendingQuestionRef = useRef('')
  const chatHeightBeforeRef = useRef(0)
  const chatResizeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const copyTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const pillRafRef = useRef(0)

  askOpenRef.current = askOpen
  contactOpenRef.current = contactOpen
  messagesRef.current = chat.messages
  isThinkingRef.current = chat.isThinking

  const endChatResize = useCallback((el: HTMLElement) => {
    el.style.height = ''
    el.classList.remove(styles['is-resizing'])
    if (chatResizeTimerRef.current) {
      clearTimeout(chatResizeTimerRef.current)
      chatResizeTimerRef.current = null
    }
    el.scrollTo({ top: el.scrollHeight, behavior: prefersReducedMotion() ? 'auto' : 'smooth' })
  }, [])

  const submitQuestion = useCallback(
    async (overrideText?: string) => {
      const text = (overrideText ?? chat.draft).trim()
      if (!text || isThinkingRef.current) return

      chatHeightBeforeRef.current = chatRef.current?.offsetHeight ?? 0
      isThinkingRef.current = true
      const nextMessages: ChatMessage[] = [...messagesRef.current, { role: 'user', text }]
      messagesRef.current = nextMessages
      dispatch({ type: 'SUBMIT_START', text })

      try {
        const history = nextMessages.slice(-10)
        if (history[0]?.role === 'assistant') history.shift()
        const { reply } = await apiFetch<{ reply: string }>('/api/chat', {
          json: {
            locale,
            messages: history.map(({ role, text: content }) => ({ role, content })),
          },
        })
        if (!isMountedRef.current) return
        chatHeightBeforeRef.current = chatRef.current?.offsetHeight ?? 0
        dispatch({ type: 'SUBMIT_SUCCESS', reply })
      } catch (error: unknown) {
        if (!isMountedRef.current) return
        const fallback =
          locale === 'fr'
            ? 'Je ne peux pas répondre pour le moment. Réessayez dans un instant.'
            : 'I can’t answer right now. Please try again in a moment.'
        const message = error instanceof ApiError && error.statusMessage ? error.statusMessage : fallback
        chatHeightBeforeRef.current = chatRef.current?.offsetHeight ?? 0
        dispatch({ type: 'SUBMIT_ERROR', message })
      } finally {
        isThinkingRef.current = false
      }
    },
    [chat.draft, locale],
  )

  const submitQuestionRef = useRef(submitQuestion)
  submitQuestionRef.current = submitQuestion

  const syncPill = useCallback((animateFromPrevious: boolean) => {
    const bar = barRef.current
    if (!bar) return

    if (pillRafRef.current) {
      cancelAnimationFrame(pillRafRef.current)
      pillRafRef.current = 0
    }

    const activeEl = contactOpenRef.current
      ? bar.querySelector<HTMLElement>('[data-sd-plain="true"][data-sd-active="true"]')
      : bar.querySelector<HTMLElement>('[data-sd-active="true"]')

    if (!activeEl) {
      setPillVisible(false)
      setPillReady(false)
      lastPillRect = null
      return
    }

    const nextRect: PillRect = {
      left: activeEl.offsetLeft,
      width: activeEl.offsetWidth,
    }
    const reduced = prefersReducedMotion()

    if (animateFromPrevious && lastPillRect && !reduced) {
      const prevRect = lastPillRect
      setPillReady(false)
      setPillVisible(true)
      setPillStyle({
        width: `${prevRect.width}px`,
        transform: `translate3d(${prevRect.left}px, 0, 0)`,
      })
      pillRafRef.current = requestAnimationFrame(() => {
        pillRafRef.current = 0
        if (!barRef.current) return
        void barRef.current.offsetWidth
        setPillReady(true)
        setPillStyle({
          width: `${nextRect.width}px`,
          transform: `translate3d(${nextRect.left}px, 0, 0)`,
        })
      })
    } else {
      setPillVisible(true)
      setPillReady(!reduced)
      setPillStyle({
        width: `${nextRect.width}px`,
        transform: `translate3d(${nextRect.left}px, 0, 0)`,
      })
    }

    lastPillRect = nextRect
  }, [])

  // Handle mode="out-in" transition between the dock row and ask panel.
  useEffect(() => {
    const targetView: SwapView = askOpen ? 'ask' : 'row'
    if (targetView === displayedView) return

    if (prefersReducedMotion()) {
      setDisplayedView(targetView)
      setSwapPhase('idle')
      return
    }

    setSwapPhase('leaving')
    const leaveTimer = setTimeout(() => {
      setDisplayedView(targetView)
      setSwapPhase('entering-from')
    }, 150)

    return () => clearTimeout(leaveTimer)
  }, [askOpen, displayedView])

  useEffect(() => {
    if (swapPhase !== 'entering-from') return

    let enterTimer: ReturnType<typeof setTimeout> | null = null
    const rafId = requestAnimationFrame(() => {
      setSwapPhase('entering')
      if (displayedView === 'ask') {
        inputRef.current?.focus({ preventScroll: true })
        if (pendingQuestionRef.current) {
          const q = pendingQuestionRef.current
          pendingQuestionRef.current = ''
          void submitQuestionRef.current(q)
        }
      }
      enterTimer = setTimeout(() => {
        setSwapPhase('idle')
        if (displayedView === 'row') {
          syncPill(false)
        }
      }, 240)
    })

    return () => {
      cancelAnimationFrame(rafId)
      if (enterTimer) clearTimeout(enterTimer)
    }
  }, [swapPhase, displayedView, syncPill])

  // Immediate enter/after-enter hooks when reduced motion skips the swap phases.
  useEffect(() => {
    if (!prefersReducedMotion() || swapPhase !== 'idle') return
    if (displayedView === 'ask') {
      inputRef.current?.focus({ preventScroll: true })
      if (pendingQuestionRef.current) {
        const q = pendingQuestionRef.current
        pendingQuestionRef.current = ''
        void submitQuestionRef.current(q)
      }
    } else {
      syncPill(false)
    }
  }, [displayedView, swapPhase, syncPill])

  // Card resize: the chat grows and shrinks as turns arrive. Height is measured
  // before and after the DOM update and tweened with transform-free CSS height.
  useLayoutEffect(() => {
    if (displayedView !== 'ask') return
    const el = chatRef.current
    if (!el) return

    const from = chatHeightBeforeRef.current
    el.style.height = 'auto'
    const to = el.offsetHeight
    chatHeightBeforeRef.current = to

    if (!from || from === to || prefersReducedMotion()) {
      endChatResize(el)
      return
    }

    el.classList.add(styles['is-resizing'])
    el.style.height = `${from}px`
    void el.offsetHeight
    el.style.height = `${to}px`

    if (chatResizeTimerRef.current) clearTimeout(chatResizeTimerRef.current)
    chatResizeTimerRef.current = setTimeout(() => endChatResize(el), 260)
  }, [chat.messages.length, chat.isThinking, displayedView, endChatResize])

  // Sync sliding pill when activeTab, contactOpen, or locale changes.
  useLayoutEffect(() => {
    if (displayedView !== 'row') return
    syncPill(true)
  }, [activeTab, contactOpen, locale, displayedView, syncPill])

  // Global event listeners & unmount cleanup.
  useEffect(() => {
    isMountedRef.current = true

    function onDocClick(e: MouseEvent) {
      if (!dockRef.current) return
      if (!dockRef.current.contains(e.target as Node)) {
        setContactOpen(false)
      }
    }

    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setContactOpen(false)
        setAskOpen(false)
      }
    }

    function onAskRequest(e: Event) {
      const question = (e as CustomEvent<{ question?: string }>).detail?.question?.trim() ?? ''
      if (askOpenRef.current) {
        if (question) {
          void submitQuestionRef.current(question)
        } else {
          inputRef.current?.focus({ preventScroll: true })
        }
        return
      }
      pendingQuestionRef.current = question
      setContactOpen(false)
      setAskOpen(true)
    }

    function onResize() {
      syncPill(false)
    }

    document.addEventListener('click', onDocClick)
    document.addEventListener('keydown', onKeyDown)
    window.addEventListener('portfolio:ask', onAskRequest)
    window.addEventListener('resize', onResize, { passive: true })

    return () => {
      isMountedRef.current = false
      if (chatResizeTimerRef.current) {
        clearTimeout(chatResizeTimerRef.current)
        chatResizeTimerRef.current = null
      }
      if (copyTimerRef.current) {
        clearTimeout(copyTimerRef.current)
        copyTimerRef.current = null
      }
      if (pillRafRef.current) {
        cancelAnimationFrame(pillRafRef.current)
        pillRafRef.current = 0
      }
      document.removeEventListener('click', onDocClick)
      document.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('portfolio:ask', onAskRequest)
      window.removeEventListener('resize', onResize)
    }
  }, [syncPill])

  function onAskPointerMove(e: ReactPointerEvent<HTMLButtonElement>) {
    const rect = e.currentTarget.getBoundingClientRect()
    setPointerPos({
      mx: e.clientX - rect.left,
      my: e.clientY - rect.top,
    })
  }

  function openAsk() {
    setContactOpen(false)
    setAskOpen(true)
  }

  function closeAsk() {
    setAskOpen(false)
  }

  function askSuggestion(q: string) {
    void submitQuestion(q)
  }

  function handleFormSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    void submitQuestion()
  }

  async function copyEmail() {
    const ok = await copyText(navigator.clipboard, meta.emailValue)
    if (!isMountedRef.current) return
    setCopied(ok)
    setCopyFailed(!ok)
    if (copyTimerRef.current) clearTimeout(copyTimerRef.current)
    copyTimerRef.current = setTimeout(() => {
      setCopied(false)
      copyTimerRef.current = null
    }, 1800)
  }

  const swapClass =
    swapPhase === 'leaving'
      ? cx(styles['sd-swap-leave-active'], styles['sd-swap-leave-to'])
      : swapPhase === 'entering-from'
        ? styles['sd-swap-enter-from']
        : swapPhase === 'entering'
          ? styles['sd-swap-enter-active']
          : undefined

  return (
    <div ref={dockRef} className={cx(styles.sd, 'is-menu', intro && styles['is-intro'])}>
      {displayedView === 'ask' ? (
        <form
          className={cx(styles['sd-shell'], styles['sd-prompt'], swapClass)}
          onSubmit={handleFormSubmit}
        >
          <div
            ref={chatRef}
            className={styles['sd-chat']}
            data-lenis-prevent=""
            aria-live="polite"
            aria-busy={chat.isThinking}
          >
            <div className={styles['sd-chat-tag']}>{meta.assistantLabel}</div>
            <p className={cx(styles['sd-turn'], styles['is-assistant'])}>{meta.askGreeting}</p>

            {chat.messages.length === 0 && (
              <div className={styles['sd-suggestions']}>
                {meta.suggestions.map((q) => (
                  <button
                    key={q}
                    type="button"
                    className={styles['sd-suggestion']}
                    onClick={() => askSuggestion(q)}
                  >
                    {q}
                  </button>
                ))}
              </div>
            )}

            {chat.messages.map((msg, idx) => (
              <div
                key={idx}
                className={cx(
                  styles['sd-turn'],
                  msg.role === 'user' ? styles['is-user'] : styles['is-assistant'],
                )}
              >
                {msg.role === 'user' ? (
                  <div>{msg.text}</div>
                ) : (
                  <div className={styles['sd-answer']}>
                    {(formatAnswer(msg.text) as AnswerBlock[]).map((block, blockIndex) => {
                      if (block.type === 'heading') {
                        return (
                          <p key={blockIndex} className={styles['sd-answer-heading']}>
                            {block.parts[0]?.text}
                          </p>
                        )
                      }
                      if (block.type === 'list') {
                        return (
                          <ul key={blockIndex}>
                            {block.items.map((item, itemIndex) => (
                              <li key={itemIndex}>
                                {item.map((part, partIndex) =>
                                  part.strong ? (
                                    <strong key={partIndex}>{part.text}</strong>
                                  ) : (
                                    <Fragment key={partIndex}>{part.text}</Fragment>
                                  ),
                                )}
                              </li>
                            ))}
                          </ul>
                        )
                      }
                      return (
                        <p key={blockIndex}>
                          {block.parts.map((part, partIndex) =>
                            part.strong ? (
                              <strong key={partIndex}>{part.text}</strong>
                            ) : (
                              <Fragment key={partIndex}>{part.text}</Fragment>
                            ),
                          )}
                        </p>
                      )
                    })}
                  </div>
                )}
              </div>
            ))}

            {chat.isThinking && (
              <div
                className={cx(styles['sd-turn'], styles['is-assistant'], styles['sd-thinking'])}
                role="status"
              >
                <span className={styles['sd-sr']}>
                  {locale === 'fr' ? 'Réflexion…' : 'Thinking…'}
                </span>
                <span className={styles['sd-thinking-lines']} aria-hidden="true">
                  <span className={cx('t-skel', styles['sd-skel-line'])} />
                  <span className={cx('t-skel', styles['sd-skel-line'], styles['is-short'])} />
                </span>
              </div>
            )}
          </div>

          <div className={styles['sd-prompt-bar']}>
            <button
              type="button"
              className={styles['sd-round']}
              aria-label="Close"
              onClick={closeAsk}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M3 3L11 11M11 3L3 11"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                />
              </svg>
            </button>

            <input
              ref={inputRef}
              value={chat.draft}
              onChange={(e) => dispatch({ type: 'SET_DRAFT', value: e.target.value })}
              type="text"
              name="ask-question"
              className={styles['sd-input']}
              placeholder={meta.askPlaceholder}
              aria-label={meta.askPlaceholder}
              autoComplete="off"
              maxLength={1500}
              disabled={chat.isThinking}
            />

            <button
              type="submit"
              className={cx(styles['sd-round'], styles['sd-send'])}
              aria-label="Send"
              disabled={!chat.draft.trim() || chat.isThinking}
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true">
                <path
                  d="M7 11.5V2.5M7 2.5L3 6.5M7 2.5L11 6.5"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          </div>
        </form>
      ) : (
        <div className={cx(styles['sd-row'], swapClass)}>
          <button
            type="button"
            className={cx(styles['sd-shell'], styles['sd-ask'])}
            aria-label={meta.ask}
            style={
              {
                '--sd-mx': `${pointerPos.mx}px`,
                '--sd-my': `${pointerPos.my}px`,
              } as CSSProperties
            }
            onClick={openAsk}
            onPointerMove={onAskPointerMove}
          >
            <span className={styles['sd-ask-halo']} aria-hidden="true" />
            <span className={styles['sd-ask-inner']}>
              <svg
                className={styles['sd-ask-icon']}
                width="16"
                height="16"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 2C4.686 2 2 4.686 2 8V13.2C2 13.75 2.62 14.08 3.08 13.77L4.8 12.6L6.3 13.73C6.71 14.04 7.29 14.04 7.7 13.73L8 13.5L8.3 13.73C8.71 14.04 9.29 14.04 9.7 13.73L11.2 12.6L12.92 13.77C13.38 14.08 14 13.75 14 13.2V8C14 4.686 11.314 2 8 2Z"
                  fill="currentColor"
                />
                <rect x="5.5" y="6.5" width="1.6" height="2.4" rx="0.8" fill="#141416" />
                <rect x="8.9" y="6.5" width="1.6" height="2.4" rx="0.8" fill="#141416" />
              </svg>
              {meta.ask}
            </span>
          </button>

          <nav
            className={cx(styles['sd-shell'], styles['sd-nav'], contactOpen && styles['is-open'])}
            aria-label="Site"
          >
            <div id="sd-contact" className={styles['sd-drawer']} inert={!contactOpen}>
              <div className={styles['sd-drawer-inner']}>
                <ul className={styles['sd-links']}>
                  <li className={styles['sd-link']}>
                    <span className={styles['sd-link-label']}>{meta.emailLabel}</span>
                    <a href={`mailto:${meta.emailValue}`} className={styles['sd-link-value']}>
                      {meta.emailValue}
                    </a>
                    <div className={styles['sd-copy-wrap']}>
                      <button
                        type="button"
                        className={cx(styles['sd-copy'], copied && styles['is-done'])}
                        onClick={copyEmail}
                      >
                        {copied ? meta.copied : meta.copy}
                      </button>
                      {copyFailed && (
                        <span className={styles['sd-copy-error']} role="status">
                          {meta.copyFailed}
                        </span>
                      )}
                    </div>
                  </li>

                  <li>
                    <a
                      href={`tel:${meta.phoneValue.replace(/\s+/g, '')}`}
                      className={styles['sd-link']}
                      onClick={() => setContactOpen(false)}
                    >
                      <span className={styles['sd-link-label']}>{meta.phoneLabel}</span>
                      <span className={styles['sd-link-value']}>{meta.phoneValue}</span>
                      <svg
                        className={styles['sd-link-icon']}
                        width="13"
                        height="13"
                        viewBox="0 0 13 13"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 9.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  </li>

                  <li>
                    <a
                      href={meta.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles['sd-link']}
                      onClick={() => setContactOpen(false)}
                    >
                      <span className={styles['sd-link-label']}>{meta.githubLabel}</span>
                      <span className={styles['sd-link-value']}>{meta.githubValue}</span>
                      <svg
                        className={styles['sd-link-icon']}
                        width="13"
                        height="13"
                        viewBox="0 0 13 13"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 9.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  </li>

                  <li>
                    <a
                      href={meta.githubProUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles['sd-link']}
                      onClick={() => setContactOpen(false)}
                    >
                      <span className={styles['sd-link-label']}>{meta.githubProLabel}</span>
                      <span className={styles['sd-link-value']}>{meta.githubProValue}</span>
                      <svg
                        className={styles['sd-link-icon']}
                        width="13"
                        height="13"
                        viewBox="0 0 13 13"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 9.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  </li>

                  <li>
                    <a
                      href={meta.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles['sd-link']}
                      onClick={() => setContactOpen(false)}
                    >
                      <span className={styles['sd-link-label']}>{meta.linkedinLabel}</span>
                      <span className={styles['sd-link-value']}>{meta.linkedinValue}</span>
                      <svg
                        className={styles['sd-link-icon']}
                        width="13"
                        height="13"
                        viewBox="0 0 13 13"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M3.5 9.5L9.5 3.5M9.5 3.5H4.5M9.5 3.5V8.5"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </a>
                  </li>

                  <li>
                    <Link
                      href={locale === 'fr' ? '/fr/audit' : '/audit'}
                      className={cx(styles['sd-link'], styles['is-audit'])}
                      onClick={() => setContactOpen(false)}
                    >
                      <span className={styles['sd-link-label']}>{meta.auditLabel}</span>
                      <span className={styles['sd-link-value']}>{meta.auditValue}</span>
                      <svg
                        className={styles['sd-link-icon']}
                        width="13"
                        height="13"
                        viewBox="0 0 13 13"
                        fill="none"
                        aria-hidden="true"
                      >
                        <path
                          d="M2.5 6.5H10.5M10.5 6.5L7 3M10.5 6.5L7 10"
                          stroke="currentColor"
                          strokeWidth="1.25"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                    </Link>
                  </li>
                </ul>
              </div>
            </div>

            <div ref={barRef} className={cx(styles['sd-bar'], pillVisible && styles['has-pill'])}>
              {pillVisible && (
                <span
                  className={cx(styles['sd-pill'], 't-beam', pillReady && styles['is-animated'])}
                  style={pillStyle}
                  aria-hidden="true"
                />
              )}

              <Link
                href={locale === 'fr' ? '/fr' : '/'}
                className={cx(styles['sd-item'], activeTab === 'home' && styles['is-active'])}
                data-sd-active={activeTab === 'home' ? 'true' : undefined}
              >
                <span className={styles['sd-dot']} aria-hidden="true" />
                {meta.home}
              </Link>

              <Link
                href={locale === 'fr' ? '/fr/services' : '/services'}
                className={cx(styles['sd-item'], activeTab === 'services' && styles['is-active'])}
                data-sd-active={activeTab === 'services' ? 'true' : undefined}
              >
                <span className={styles['sd-dot']} aria-hidden="true" />
                {meta.services}
              </Link>

              <Link
                href={locale === 'fr' ? '/fr/about' : '/about'}
                className={cx(styles['sd-item'], activeTab === 'about' && styles['is-active'])}
                data-sd-active={activeTab === 'about' ? 'true' : undefined}
              >
                <span className={styles['sd-dot']} aria-hidden="true" />
                {meta.about}
              </Link>

              <button
                type="button"
                className={cx(
                  styles['sd-item'],
                  styles['is-plain'],
                  (contactOpen || activeTab === 'contact') && styles['is-active'],
                )}
                data-sd-plain="true"
                data-sd-active={contactOpen || activeTab === 'contact' ? 'true' : undefined}
                aria-expanded={contactOpen}
                aria-controls="sd-contact"
                onClick={() => setContactOpen((prev) => !prev)}
              >
                {meta.contact}
              </button>
            </div>
          </nav>
        </div>
      )}
    </div>
  )
}
