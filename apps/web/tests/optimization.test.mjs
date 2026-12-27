import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import test from 'node:test'

const appDir = path.resolve(import.meta.dirname, '..')
const nextDir = path.join(appDir, '.next')
const nextAppDir = path.join(nextDir, 'server/app')

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full, out)
    else out.push(full)
  }
  return out
}

test('llms.txt follows standard markdown structure for Agentic Browsing', () => {
  const content = fs.readFileSync(path.join(appDir, 'public/llms.txt'), 'utf8')
  const h1Lines = content.split('\n').filter((line) => /^#\s+\S/.test(line))
  assert.equal(h1Lines.length, 1)
  assert.match(content, /^>\s+\S/m)
  assert.match(content, /\[[^\]]+\]\(https:\/\/[^)]+\)/)
  assert.ok(content.length >= 200)
})

test('robots.txt allows crawling', () => {
  const content = fs.readFileSync(path.join(appDir, 'public/robots.txt'), 'utf8')
  assert.match(content, /User-agent:\s*\*/i)
  assert.match(content, /Allow:\s*\//i)
})

test('built output preloads hero fonts, externalizes SVG artwork and never ships API secrets to the browser', () => {
  const indexPath = path.join(nextAppDir, 'en.html')
  if (!fs.existsSync(indexPath)) return

  const html = fs.readFileSync(indexPath, 'utf8')
  const head = html.slice(0, html.indexOf('</head>'))

  // next/font/local emits <link rel="preload" as="font"> for preloaded faces.
  const fontPreloads = [...head.matchAll(/<link[^>]+rel="preload"[^>]+as="font"[^>]*>/g)]
  assert.ok(fontPreloads.length >= 2, `Expected hero font preloads, found ${fontPreloads.length}`)

  assert.equal(html.includes('src="data:image/svg+xml'), false, 'Expected no inline SVG data URI img elements in HTML')

  const artworkDir = path.join(nextAppDir, 'artwork')
  const artworkBodies = walk(artworkDir).filter((file) => file.endsWith('.svg.body'))
  assert.ok(artworkBodies.length >= 40, `Expected >= 40 prerendered SVG artworks, found ${artworkBodies.length}`)
  for (const bodyPath of artworkBodies) {
    assert.match(fs.readFileSync(bodyPath, 'utf8'), /^<svg\s/)
  }

  // Secrets live only in the NestJS API. Nothing in the client bundle may reference them.
  const clientFiles = walk(path.join(nextDir, 'static')).filter((file) => file.endsWith('.js'))
  assert.ok(clientFiles.length > 0, 'Expected client JS chunks')
  for (const file of clientFiles) {
    const code = fs.readFileSync(file, 'utf8')
    assert.equal(/GEMINI_API|generativelanguage\.googleapis|RESEND_API_KEY|WEB3FORMS|api\.web3forms\.com/i.test(code), false, `Secret or provider reference leaked into ${path.relative(appDir, file)}`)
  }
})
