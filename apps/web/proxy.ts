import { type NextRequest, NextResponse } from 'next/server'

/**
 * Locale routing (Next 16 "proxy", formerly middleware).
 * - English is served without a prefix: /about is rewritten internally to /en/about.
 * - French keeps its /fr prefix and maps straight onto app/[locale].
 * - Visible /en URLs redirect to the unprefixed canonical URL (no duplicate content).
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/en' || pathname.startsWith('/en/')) {
    const url = request.nextUrl.clone()
    url.pathname = pathname.slice(3) || '/'
    return NextResponse.redirect(url, 308)
  }

  if (pathname === '/fr' || pathname.startsWith('/fr/')) {
    return NextResponse.next()
  }

  const url = request.nextUrl.clone()
  url.pathname = pathname === '/' ? '/en' : `/en${pathname}`
  return NextResponse.rewrite(url)
}

export const config = {
  // Skip API proxying, Next internals, generated artwork, metadata routes and any file with an extension.
  matcher: ['/((?!api/|_next/|artwork/|.*\\..*).*)'],
}
