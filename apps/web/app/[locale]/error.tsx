'use client'

import NotFoundView from '@/components/NotFoundView'

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <NotFoundView statusCode={500} onRetry={reset} />
}
