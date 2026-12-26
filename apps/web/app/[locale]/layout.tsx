import '../globals.css'
import { Analytics } from '@vercel/analytics/next'
import type { Metadata, Viewport } from 'next'
import localFont from 'next/font/local'
import { notFound } from 'next/navigation'
import type { ReactNode } from 'react'
import MotionProvider from '@/components/MotionProvider'
import { isLocale, LOCALES } from '@/lib/pageSeo'

const roobert = localFont({
  src: '../fonts/roobert-vf.woff2',
  variable: '--nf-roobert',
  weight: '100 900',
  display: 'swap',
  preload: true,
})

const geist = localFont({
  src: '../fonts/geist-latin-wght-normal.woff2',
  variable: '--nf-geist',
  weight: '100 900',
  display: 'swap',
  preload: false,
})

const geistMono = localFont({
  src: '../fonts/geist-mono-latin-wght-normal.woff2',
  variable: '--nf-geist-mono',
  weight: '100 900',
  display: 'swap',
  preload: true,
})

const publicSans = localFont({
  src: '../fonts/public-sans-latin-wght-normal.woff2',
  variable: '--nf-public-sans',
  weight: '100 900',
  display: 'swap',
  preload: true,
})

// First visit of the session: hide the hero until the pixel-fill intro hands off.
// Runs before paint; skipped for reduced motion, returning navigation and storage errors.
const INTRO_GATE_SCRIPT =
  "try{if(!sessionStorage.getItem('lunar-intro-seen')&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&location.pathname.replace(/\\/$/,'').replace(/^\\/fr$/,'')==='')document.documentElement.classList.add('lunar-intro')}catch(e){}"

const googleVerification = process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || 'GxQQ0BxHjFfjhPg5U7iH8o7o-LH8dEsl4mRKJapEUDE'
const bingVerification = process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION || ''

export const metadata: Metadata = {
  icons: { icon: [{ url: '/favicon.ico', type: 'image/x-icon' }] },
  verification: {
    google: googleVerification || undefined,
    other: bingVerification ? { 'msvalidate.01': bingVerification } : undefined,
  },
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0b0b',
}

export const dynamicParams = false

export function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }))
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()

  return (
    <html
      lang={locale}
      className={`${roobert.variable} ${geist.variable} ${geistMono.variable} ${publicSans.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script id="lunar-intro-gate" dangerouslySetInnerHTML={{ __html: INTRO_GATE_SCRIPT }} />
      </head>
      <body>
        <MotionProvider>{children}</MotionProvider>
        <Analytics />
      </body>
    </html>
  )
}
