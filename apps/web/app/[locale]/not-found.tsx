import type { Metadata } from 'next'
import NotFoundView from '@/components/NotFoundView'

export const metadata: Metadata = {
  title: { absolute: 'Page not found — Lokesh Mendake' },
  robots: 'noindex, nofollow',
}

export default function NotFound() {
  return <NotFoundView statusCode={404} />
}
