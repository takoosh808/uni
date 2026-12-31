import { spawnSync } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync, writeFileSync, readFileSync, readdirSync, statSync } from 'node:fs'
import { resolve, join } from 'node:path'
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import next from 'next'

const require = createRequire(import.meta.url)
process.chdir(fileURLToPath(new URL('.', import.meta.url)))
Object.assign(process.env, { NEXT_TELEMETRY_DISABLED: '1', NODE_ENV: 'production', CI: '1' })
const host = '127.0.0.1'
const version = name => require(name + '/package.json').version
const runDir = resolve('trial-' + Date.now())
const fixture = Array.from({ length: 20 }, (_, i) => ({ id: i+1, title: 'Synthetic thought ' + (i+1), links: [i+2, i+3] }))
const source = `import React, {useEffect, useState} from 'react'
export default function Thoughts(){
  const [rows,setRows]=useState([])
  const [selected,setSelected]=useState(0)
  useEffect(()=>{
    const api=new URLSearchParams(location.search).get('api')
    if(!/^http:\\/\\/127\\.0\\.0\\.1:\\d+$/.test(api)) return
    fetch(api+'/thoughts').then(r=>r.json()).then(setRows)
  },[])
  return <main><h1>uni</h1>{rows.map((r,i)=><button key={r.id} onClick={()=>setSelected(i)}>{r.title}</button>)}
    {rows.length>0 && <output>{rows[selected].title+' → '+rows[selected].links.join(', ')}</output>}</main>
}`
const stats = {}
const dirs = {}
for (const name of ['next','vite']) {
  const dir = dirs[name] = join(runDir,name)
  mkdirSync(join(dir,'pages'),{recursive:true})
  writeFileSync(join(dir,'pages/index.jsx'),source)
  writeFileSync(join(dir,'package.json'),'{"private":true}')
  if (name==='next') writeFileSync(join(dir,'next.config.mjs'),'export default {experimental:{cpus:1},poweredByHeader:false}')
  else {
    writeFileSync(join(dir,'index.html'),'<!doctype html><html><head><meta charset="utf-8"></head><body><div id="root"></div><script type="module" src="/main.jsx"></script></body></html>')
    writeFileSync(join(dir,'main.jsx'),"import React from 'react';import {createRoot} from 'react-dom/client';import Thoughts from './pages/index.jsx';createRoot(document.querySelector('#root')).render(<Thoughts />)")
  }
  const cli = name==='next' ? require.resolve('next/dist/bin/next') : join(require.resolve('vite/package.json'),'../bin/vite.js')
  const start=performance.now()
  const build=spawnSync(process.execPath,[cli,'build',...(name==='next'?['--webpack']:[])],{cwd:dir,stdio:'inherit',timeout:90000})
  if(build.status!==0) throw build.error??new Error(name+' build failed')
  const buildMs=Math.round(performance.now()-start)
  const assetPath=join(dir,name==='next'?'.next/static':'dist')
  const files=readdirSync(assetPath,{recursive:true}).filter(f=>f.endsWith('.js')).map(f=>join(assetPath,f))
  stats[name]={buildMs,staticJsFiles:files.length,staticJsBytes:files.reduce((n,f)=>n+statSync(f).size,0),staticJsGzipBytes:files.reduce((n,f)=>n+gzipSync(readFileSync(f)).length,0),samples:[]}
}
const listen=async handler=>{
  const server=createServer(handler)
  await new Promise((ok,fail)=>server.once('error',fail).listen(0,host,ok))
  return 'http://'+host+':'+server.address().port
}
const main=async()=>{
  let calls=0
  const api=await listen((req,res)=>{
    if(req.url!='/thoughts')return res.writeHead(404).end()
    calls++
    res.writeHead(200,{'Content-Type':'application/json','Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}).end(JSON.stringify(fixture))
  })
  const app=next({dev:false,dir:dirs.next,hostname:host})
  await app.prepare()
  const urls={next:await listen(app.getRequestHandler()),vite:await listen((req,res)=>{
    const path=new URL(req.url,'http://localhost').pathname
    if(path!=='/'&&!/^\/assets\/[\w-]+\.js$/.test(path))return res.writeHead(404).end()
    res.writeHead(200,{'Content-Type':path==='/'?'text/html':'application/javascript'}).end(readFileSync(join(dirs.vite,'dist',path==='/'?'index.html':path)))
  })}
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',headless:true,args:['--disable-background-networking','--disable-component-update','--disable-sync','--no-first-run','--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE 127.0.0.1']})
  try{
    const browserVersion=browser.version()
    for(let i=0;i<7;i++)for(const name of i%2?['vite','next']:['next','vite']){
      const page=await browser.newPage()
      page.setDefaultTimeout(5000)
      const errors=[]
      page.on('pageerror',e=>errors.push(e.message))
      await page.route('**/*',route=>[api,urls[name]].includes(new URL(route.request().url()).origin)?route.continue():route.abort())
      await page.addInitScript(()=>new MutationObserver((_,o)=>{if(document.querySelector('output')){performance.mark('output');o.disconnect()}}).observe(document,{childList:true,subtree:true}))
      const before=calls
      const response=await page.goto(urls[name]+'/?api='+api)
      assert.equal(response.status(),200)
      await page.waitForSelector('output')
      assert.deepEqual(await page.locator('button').allTextContents(),fixture.map(f=>f.title))
      assert.equal(await page.locator('output').textContent(),'Synthetic thought 1 → 2, 3')
      await page.locator('button').last().click()
      assert.equal(await page.locator('output').textContent(),'Synthetic thought 20 → 21, 22')
      assert.equal(calls-before,1)
      assert.deepEqual(errors,[])
      const sample=await page.evaluate(()=>({outputDomMs:Math.round(performance.getEntriesByName('output')[0].startTime),jsDecodedBytes:performance.getEntriesByType('resource').filter(r=>new URL(r.name).pathname.endsWith('.js')).reduce((n,r)=>n+r.decodedBodySize,0)}))
      assert(sample.jsDecodedBytes>0)
      if(i)stats[name].samples.push(sample)
      await page.close()
    }
    const results={node:process.version,platform:process.platform,versions:Object.fromEntries(['next','vite','react','react-dom','playwright-core'].map(n=>[n,version(n)])),browser:'Edge '+browserVersion,method:'One clean production build each. Next Pages Router webpack next server and Vite static dist. Identical client component, separate local API, 20 synthetic thoughts. One warmup then six alternating new contexts per app. No network shaping. DOM insertion timing excludes paint. Static JS includes all output chunks. Gzip per file. No field data.',checks:'Every page required HTTP 200, all titles, first and last linked outputs after selection, one API call, no page errors.',calls,stats}
    writeFileSync('results.json',JSON.stringify(results,null,2)+'\n')
    console.log(results)
  }finally{await browser.close()}
}
main().then(()=>process.exit(0),err=>{console.error(err);process.exit(1)})
