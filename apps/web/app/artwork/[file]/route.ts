import { getArtworkFiles, getArtworkSvgByFile } from '@portfolio/shared'

// Every SVG is known at build time, so each one is prerendered as a static file.
export const dynamic = 'force-static'
export const dynamicParams = false

export function generateStaticParams() {
  return getArtworkFiles().map((file) => ({ file }))
}

export async function GET(_request: Request, { params }: { params: Promise<{ file: string }> }) {
  const { file } = await params
  const svg = getArtworkSvgByFile(file)
  if (!svg) {
    return new Response('Artwork not found', { status: 404 })
  }
  return new Response(svg, {
    headers: {
      'content-type': 'image/svg+xml; charset=utf-8',
      'cache-control': 'public, max-age=31536000, immutable',
    },
  })
}
