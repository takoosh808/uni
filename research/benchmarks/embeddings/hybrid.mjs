import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'
import {execFileSync} from 'node:child_process'
const read=f=>readFileSync(f,'utf8')
const lines=f=>read(f).trim().split(/\r?\n/).map(line=>line.split('|'))
const old=JSON.parse(read('bloom-results.json'))
const topics=[],cases=[]
for(const [id,[text,...rest]] of lines('fresh.txt').entries()){
  topics.push({id,text})
  assert.equal(rest.length,8)
  rest.forEach((text,i)=>cases.push({text,kind:i<3?'question':i<5?'opposite':'control',targets:i<5?[id]:[]}))
}
for(const [i,row] of lines('bridges.txt').entries()){
  assert.equal(row.length,4)
  for(const text of row)cases.push({text,kind:'bridge',targets:[2*i,2*i+1]})
}
assert.equal(topics.length,30)
assert.equal(cases.length,300)
assert.equal(new Set(cases.map(q=>q.text)).size,300)
assert(cases.every(q=>q.targets.every(id=>topics[id])&&![...old.cases,...old.multi,...old.topics,...topics].some(x=>x.text===q.text)))
const methods=['MiniLM','BM25','Weighted','RRF']
const method=process.argv[2]
if(!method){
  const results=methods.map(m=>JSON.parse(execFileSync(process.execPath,[process.argv[1],m],{encoding:'utf8'})))
  console.table(results.map(({rows,...summary})=>summary))
  writeFileSync('hybrid.json',JSON.stringify({node:process.version,model:old.modelSha256,topics,cases,results},null,2)+'\n')
}else{
  const model=method==='BM25'?null:await import('./minilm.mjs')
  if(model){
    assert.equal(model.digest('model.onnx'),old.modelSha256)
    assert.equal(model.digest('vocab.txt'),JSON.parse(read('results.json')).vocabSha256)
  }
  async function unit(text){
    const v=await model.embed(text),norm=Math.hypot(...v)
    return v.map(x=>x/norm)
  }
  async function build(docs){
    const vectors=[],tokens=[],df=new Map()
    for(const {text} of docs){
      if(model)vectors.push(await unit(text))
      if(method==='MiniLM')continue
      const words=text.split(' ')
      tokens.push(words)
      for(const word of new Set(words))df.set(word,(df.get(word)||0)+1)
    }
    const avg=tokens.flat().length/docs.length
    return async text=>{
      const v=model?await unit(text):null
      const words=new Set(text.split(' '))
      const scores=docs.map(({id},i)=>{
        let bm=0
        if(tokens[i])for(const word of words){
          const tf=tokens[i].filter(w=>w===word).length
          if(tf)bm+=Math.log(1+(docs.length-df.get(word)+.5)/(df.get(word)+.5))*tf*2.2/(tf+1.2*(.25+.75*tokens[i].length/avg))
        }
        const cos=v?v.reduce((s,x,j)=>s+x*vectors[i][j],0):0
        return {id,bm,cos}
      })
      for(const r of scores){
        const rank=k=>1+scores.filter(x=>x[k]>r[k]).length
        r.score=method==='MiniLM'?r.cos:method==='BM25'?r.bm:method==='Weighted'?
          .7*r.cos+.3*r.bm/(3+r.bm):1/(60+rank('cos'))+(r.bm?1/(60+rank('bm')):0)
        assert(Number.isFinite(r.score))
      }
      return scores.sort((a,b)=>b.score-a.score).slice(0,2).map(({id,score})=>({id,score}))
    }
  }
  try{
    const calibrate=await build(old.topics)
    let cutoff=0
    for(const q of old.cases.filter(q=>q.target===null))cutoff=Math.max(cutoff,(await calibrate(q.text))[0].score)
    const rank=await build(topics),rows=[]
    const start=performance.now()
    for(const {text} of cases)rows.push(await rank(text))
    const ms=(performance.now()-start)/cases.length
    const counts={topSingle:0,topBoth:0,question:0,opposite:0,falseBloom:0,both:0,partial:0,waiting:0,wrongSingle:0,wrongBridge:0}
    rows.forEach((row,i)=>{
      const {kind,targets}=cases[i]
      if(targets.length===1)counts.topSingle+=+(row[0].id===targets[0])
      if(targets.length===2)counts.topBoth+=+row.every(x=>targets.includes(x.id))
      const links=row.filter(x=>x.score>cutoff)
      const hits=links.filter(x=>targets.includes(x.id)).length
      if(kind==='control')counts.falseBloom+=+(links.length>0)
      else if(kind==='bridge'){
        counts.both+=+(hits===2)
        counts.partial+=+(hits===1)
        counts.waiting+=+!links.length
        counts.wrongBridge+=links.length-hits
      }else{
        counts[kind]+=hits
        counts.wrongSingle+=links.length-hits
      }
    })
    console.log(JSON.stringify({method,cutoff,...counts,ms,peakMiB:process.resourceUsage().maxRSS/1024,rows}))
  }finally{await model?.session.release()}
}
