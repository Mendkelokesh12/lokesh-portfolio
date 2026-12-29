'use client'

import { useEffect, useRef, useState } from 'react'
import type { Locale } from '@portfolio/shared'

export type ThemeId = 'blue' | 'emerald' | 'violet' | 'amber' | 'teal' | 'light'

interface ThemeOption {
  id: ThemeId
  label: string
  mood: { en: string; fr: string }
  bg: string
  accent: string
}

export const PORTFOLIO_THEMES: readonly ThemeOption[] = [
  { id: 'blue', label: 'Lunar Blue', mood: { en: 'Default', fr: 'Défaut' }, bg: '#0b0b0b', accent: '#78beff' },
  { id: 'emerald', label: 'Emerald Neural', mood: { en: 'AI Lab', fr: 'Lab IA' }, bg: '#070b09', accent: '#34d399' },
  { id: 'violet', label: 'Midnight Violet', mood: { en: 'Sleek', fr: 'Épuré' }, bg: '#090910', accent: '#a78bfa' },
  { id: 'amber', label: 'Obsidian Gold', mood: { en: 'Editorial', fr: 'Éditorial' }, bg: '#0c0a09', accent: '#f59e0b' },
  { id: 'teal', label: 'Cyber Teal', mood: { en: 'Cloud', fr: 'Cloud' }, bg: '#060d14', accent: '#2dd4bf' },
  { id: 'light', label: 'Editorial Light', mood: { en: 'Daylight', fr: 'Clair' }, bg: '#f8f7f4', accent: '#2563eb' },
] as const

const STORAGE_KEY = 'portfolio-theme'
const VALID_IDS = new Set<string>(PORTFOLIO_THEMES.map((t) => t.id))

function applyTheme(id: ThemeId) {
  const root = document.documentElement
  if (id === 'blue') root.removeAttribute('data-theme')
  else root.setAttribute('data-theme', id)

  const option = PORTFOLIO_THEMES.find((t) => t.id === id)
  if (option) {
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.setAttribute('content', option.bg)
  }
  try {
    localStorage.setItem(STORAGE_KEY, id)
  } catch {
    // Ignore storage failures in private browsing.
  }
}

export default function ThemeSwitcher({ locale }: { locale: Locale }) {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<ThemeId>('blue')
  const wrapRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (saved && VALID_IDS.has(saved)) {
        setActive(saved as ThemeId)
        applyTheme(saved as ThemeId)
      }
    } catch {
      // Ignore storage errors.
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const current = PORTFOLIO_THEMES.find((t) => t.id === active) ?? PORTFOLIO_THEMES[0]

  function selectTheme(id: ThemeId) {
    setActive(id)
    applyTheme(id)
    setOpen(false)
  }

  return (
    <div ref={wrapRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={locale === 'fr' ? 'Changer le thème' : 'Change theme'}
        title={locale === 'fr' ? `Thème : ${current.label}` : `Theme: ${current.label}`}
        className="inline-flex items-center gap-1.5 min-h-[34px] px-2.5 rounded-[999px] [border:var(--hairline)] bg-surface-card text-text-secondary [font:500_12px_var(--font-geist-mono)] whitespace-nowrap cursor-pointer transition-[border-color,color,transform] duration-(--duration-quick) ease-out hover:border-phosphor-50 hover:text-text-primary active:scale-(--scale-press)"
      >
        <span
          className="w-[10px] h-[10px] rounded-full shrink-0 border border-white/25"
          style={{ backgroundColor: current.accent }}
          aria-hidden="true"
        />
        <span className="[@media(max-width:480px)]:hidden">{locale === 'fr' ? 'Thème' : 'Theme'}</span>
        <svg
          width="11"
          height="11"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={`transition-transform duration-150 ${open ? 'rotate-180' : ''}`}
          aria-hidden="true"
        >
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          aria-label={locale === 'fr' ? 'Choisir un thème' : 'Choose a theme'}
          className="absolute right-0 top-[calc(100%+8px)] z-50 w-[224px] p-1.5 rounded-[14px] border border-solid border-border-glass-strong bg-surface-modal shadow-[0_18px_42px_var(--color-shadow-deep)] backdrop-blur-[16px]"
        >
          <div className="px-2.5 pt-1 pb-1.5 [font:500_10px_var(--font-geist-mono)] uppercase tracking-[0.12em] text-text-dim">
            {locale === 'fr' ? 'Apparence' : 'Appearance'}
          </div>
          <div className="flex flex-col gap-0.5">
            {PORTFOLIO_THEMES.map((theme) => {
              const isSelected = theme.id === active
              return (
                <button
                  key={theme.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={isSelected}
                  onClick={() => selectTheme(theme.id)}
                  className={`flex items-center justify-between gap-2.5 w-full px-2.5 py-2 rounded-[10px] border border-solid text-left cursor-pointer transition-colors duration-150 ${
                    isSelected
                      ? 'border-phosphor-40 bg-[rgb(var(--phosphor)/0.12)] text-text-primary'
                      : 'border-transparent bg-transparent text-text-secondary hover:bg-surface-card hover:text-text-primary'
                  }`}
                >
                  <span className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="relative flex items-center justify-center w-[20px] h-[20px] rounded-full shrink-0 border border-border-glass-mid"
                      style={{ backgroundColor: theme.bg }}
                      aria-hidden="true"
                    >
                      <span
                        className="w-[8px] h-[8px] rounded-full"
                        style={{ backgroundColor: theme.accent }}
                      />
                    </span>
                    <span className="flex flex-col min-w-0">
                      <span className="text-[13px] font-medium leading-tight truncate">{theme.label}</span>
                      <span className="[font:400_10px_var(--font-geist-mono)] text-text-dim leading-tight">
                        {theme.mood[locale]}
                      </span>
                    </span>
                  </span>
                  {isSelected && (
                    <svg
                      width="14"
                      height="14"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="text-accent shrink-0"
                      aria-hidden="true"
                    >
                      <path d="M20 6 9 17l-5-5" />
                    </svg>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
