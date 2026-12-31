import { chromium } from 'playwright-core'
import { build } from 'vite'
import { writeFile } from 'node:fs/promises'
import path from 'node:path'

const bundle = await build({
  configFile: false,
  logLevel: 'error',
  build: { write: false, lib: { entry: path.resolve('matched.js'), name: 'scene', formats: ['iife'] } }
})
const code = [bundle].flat()[0].output[0].code
const browser = await chromium.launch({ channel: 'msedge', headless: true })
try {
  const results = { node:process.version, browser: browser.version(), runs: [] }
  for (const [round,order] of ['012','120','201','210','102','021'].entries()) {
    for (const count of round%2 ? [10000,1000] : [1000,10000]) {
    for (const index of order) {
      const renderer = ['Canvas','Cytoscape','Sigma'][index]
      const page = await browser.newPage({ viewport: { width: 800, height: 800 } })
      await page.route('**/*', route => route.abort())
      const errors = []
      page.on('pageerror', e => errors.push(e))
      try {
        await page.setContent('<body style="margin:0"><div id="field" style="height:800px;width:800px"></div></body>')
        await page.addScriptTag({ content: code })
        const result = await page.evaluate(args => window.measure(...args), [renderer, count])
        const bounds = []
        for (const dx of [0,25,-25]) {
          const maxError = await page.evaluate(x => window.panCheck(x), dx)
          const image = await page.screenshot()
          const stats = await page.evaluate(async data => {
            const bmp = await createImageBitmap(new Blob([Uint8Array.from(atob(data), c => c.charCodeAt(0))], {type:'image/png'}))
            const ctx = new OffscreenCanvas(800,800).getContext('2d')
            ctx.drawImage(bmp,0,0)
            const rgba = ctx.getImageData(0,0,800,800).data
            let left = 800, top=800,bottom=0,right = 0, ink = 0
            for (let i=0;i<rgba.length;i+=4) {
              if (rgba[i] >= 230) continue
              ink++
              const x = (i/4)%800
              const y=Math.floor(i/3200)
              top=Math.min(top,y)
              bottom=Math.max(bottom,y)
              left = Math.min(left,x)
              right = Math.max(right,x)
            }
            return {top,bottom,left,right,ink}
          }, image.toString('base64'))
          bounds.push({dx,maxError,...stats})
        }
        if (bounds.some(b=>!(b.maxError<=0.01 && b.ink>=1000 && Math.abs(b.left-b.dx-38)<=1 && Math.abs(b.right-b.dx-761)<=1 && Math.abs(b.top-38)<=1 && Math.abs(b.bottom-761)<=1))) {
          throw Error(renderer + ' pan failed ' + JSON.stringify(bounds))
        }
        result.bounds = bounds
        console.log(renderer, count, result.fps)
        results.runs.push({ round, renderer, count, ...result })
      } finally {
        await page.close()
      }
      if (errors.length) throw new AggregateError(errors, renderer)
    }
  }
  }
  await writeFile(process.argv[2] || 'matched.json', JSON.stringify(results, null, 2) + '\n')
} finally {
  await browser.close()
}
