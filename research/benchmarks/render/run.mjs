import { chromium } from 'playwright-core'
import { build } from 'vite'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

const bundle = await build({
  configFile: false,
  logLevel: 'error',
  build: { write: false, lib: { entry: path.resolve('scene.js'), name: 'scene', formats: ['iife'] } }
})
const code = [bundle].flat()[0].output[0].code
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const results = { browser: browser.version(), runs: [] }
  for (const count of [1000, 10000]) {
    for (const renderer of ['Canvas', 'Cytoscape', 'Sigma']) {
      const page = await browser.newPage({ viewport: { width: 800, height: 800 } })
      await page.route('**/*', route => route.abort())
      const errors = []
      page.on('pageerror', e => errors.push(e))
      try {
        await page.setContent('<body style="margin:0"><div id="field" style="height:800px;width:800px"></div></body>')
        await page.addScriptTag({ content: code })
        const result = await page.evaluate(args => window.measure(...args), [renderer, count])
        const bounds = []
        for (const dx of [0, 25]) {
          await page.evaluate(x => window.panCheck(x), dx)
          const image = await page.screenshot()
          bounds.push(await page.evaluate(async data => {
            const bmp = await createImageBitmap(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], {type:'image/png'}))
            const ctx = new OffscreenCanvas(800,800).getContext('2d')
            ctx.drawImage(bmp,0,0)
            const rgba = ctx.getImageData(0,0,800,800).data
            let left = 800, right = 0, ink = 0
            for (let i=0;i<rgba.length;i+=4) {
              if (rgba[i] >= 230) continue
              ink++
              const x = (i/4)%800
              left = Math.min(left,x)
              right = Math.max(right,x)
            }
            return {left,right,ink}
          }, image.toString('base64')))
        }
        if (bounds.some(b=>b.ink<1000 || b.right-b.left<650) ||
            ['left','right'].some(k=>Math.abs(bounds[1][k]-bounds[0][k]-25)>3)) {
          throw Error(renderer + ' pan failed ' + JSON.stringify(bounds))
        }
        result.bounds = bounds
        console.log(renderer, count, result.fps)
        results.runs.push({ renderer, count, ...result })
      } finally {
        await page.close()
      }
      if (errors.length) throw new AggregateError(errors, renderer)
    }
  }
  await writeFile('results.json', JSON.stringify(results, null, 2) + '\n')
} finally {
  await browser.close()
}
