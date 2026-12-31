import assert from 'node:assert/strict'
import { createRequire } from 'node:module'
import { test } from 'node:test'
import { fileURLToPath } from 'node:url'

const web = new URL('../apps/web/', import.meta.url)
const requireWeb = createRequire(new URL('package.json', web))
const { createServer } = requireWeb('vite')
const { createElement } = requireWeb('react')
const { renderToStaticMarkup } = requireWeb('react-dom/server')

test('public field identifies the synthetic sample and exposes all five relationships as text', async t => {
  const vite = await createServer({
    root: fileURLToPath(web),
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  t.after(() => vite.close())
  const { Preview } = await vite.ssrLoadModule('/src/app/Preview.tsx')
  const html = renderToStaticMarkup(createElement(Preview))
  const text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  assert.match(text, /Synthetic sample/)
  assert.match(text, /Who owns the time AI saves\? Mira Chen · 5 connections/)
  assert.equal(html.match(/<li\b/g)?.length, 5)
  assert.match(text, /Automation Technology uni Open source Technology uni/)
  assert.match(text, /Productivity Economics uni/)
  assert.match(text, /The value of leisure Philosophy uni Shorter workweeks Philosophy uni/)
})
