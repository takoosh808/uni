const fs = require('node:fs')
const path = require('node:path')
const { createHash } = require('node:crypto')
const dir = fs.mkdtempSync(path.join(require('node:os').tmpdir(), 'uni-preview-'))
const file = name => path.join(dir, name)
const record = data => fs.appendFileSync(file('events.jsonl'), JSON.stringify(data) + '\n')
const widths = [320,321,359,390,405,420,440,460,480,500,540,541,575,600,640,675,700,720,768,800,838,839,840,841,900,1000,1200,1440,1586,1920,2560]
const sizes = widths.flatMap(w => [568,590,640,720,832,960].map(h => [w,h]))
sizes.push([360,640],[430,932],[768,1024],[839,900],[1280,800],[1586,992])

function inspect() {
  const issues = []
  const boxes = Array.from(document.querySelectorAll('.field li,.groups span,.idea'), el =>
    [el.className || el.textContent, el.getBoundingClientRect().toJSON()])
  if (boxes.length !== 9 || boxes.some(([,r]) => !r.width || !r.height)) issues.push('missing labels')
  if (document.querySelector('footer').getBoundingClientRect().bottom > innerHeight + .5) issues.push('footer')
  if (document.documentElement.scrollWidth > innerWidth) issues.push('overflow')
  for (const [i,[name,a]] of boxes.entries()) {
    if (a.left < 0 || a.right > innerWidth || a.top < 0 || a.bottom > innerHeight) issues.push(name)
    for (const [other,b] of boxes.slice(i+1)) {
      if (Math.min(a.right,b.right) > Math.max(a.left,b.left) &&
          Math.min(a.bottom,b.bottom) > Math.max(a.top,b.top)) issues.push([name,other])
    }
  }
  return { boxes, issues }
}

async function run() {
  const lib = process.argv[2]
  if (!lib || !path.isAbsolute(lib)) throw Error('Expected absolute playwright-core directory')
  const { chromium } = require(lib)
  const browser = await chromium.launch({ channel: 'msedge' })
  let failures = 0, errors = 0
  try {
    record({ browser: browser.version(), playwright: require(path.join(lib,'package.json')).version })
    const page = await browser.newPage({ reducedMotion: 'reduce', serviceWorkers: 'block' })
    const error = message => { errors++; record({ error: String(message) }) }
    page.on('pageerror', error)
    page.on('console', msg => msg.type() === 'error' ? error(msg.text()) : record({ console: msg.text() }))
    const origin = 'http://127.0.0.1'
    await page.route('**/*', async route => {
      const url = new URL(route.request().url())
      if (url.origin !== origin || !/^\/(assets\/[\w.-]+\.(js|css))?$/.test(url.pathname)) {
        error('Blocked ' + url.href)
        return route.abort()
      }
      try {
        const asset = url.pathname === '/' ? 'index.html' : url.pathname.slice(1)
        const body = fs.readFileSync(path.join('apps/web/dist',asset))
        record({ asset, sha256: createHash('sha256').update(body).digest('hex') })
        await route.fulfill({ body, contentType: {'.html':'text/html','.js':'application/javascript','.css':'text/css'}[path.extname(asset)] })
      } catch (e) { error(e); await route.abort() }
    })
    await page.goto(origin)
    await page.waitForSelector('.field')
    await page.evaluate(() => document.fonts.ready.then(() => true))
    const capture = name => page.screenshot({ path: file(name+'.png'), fullPage: true })
    for (const [width,height] of sizes) {
      await page.setViewportSize({width,height})
      const result = await page.evaluate(inspect)
      record({width,height,...result})
      if (result.issues.length) failures++
      if (result.issues.length || height === 568 || width === 390 && height === 640 || height === 992)
        await capture(width+'x'+height)
    }
    for (const name of ['Focus','List']) {
      await page.getByRole('button',{name}).click()
      await capture(name)
    }
  } finally { await browser.close() }
  process.exitCode = failures || errors ? 1 : 0
  console.log(sizes.length,'sizes |', failures,'layout failures |', errors,'errors |',dir)
}
run().catch(e => {
  record({ incomplete: e.stack })
  console.error('Incomplete |',dir)
  process.exitCode = 2
})
