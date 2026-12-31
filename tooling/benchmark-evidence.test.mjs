import assert from 'node:assert/strict'
import {readFileSync,readdirSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {test} from 'node:test'
import {fileURLToPath} from 'node:url'
import {join} from 'node:path'

const root=fileURLToPath(new URL('../research/benchmarks/',import.meta.url))
const read=path=>JSON.parse(readFileSync(join(root,path),'utf8'))
const mean=a=>Number((a.reduce((x,y)=>x+y,0)/a.length).toFixed(4))

test('identify the local benchmark snapshot',t=>{
  const hash=createHash('sha256')
  for(const name of readdirSync(root,{recursive:true}).sort()){
    const path=join(root,name)
    if(statSync(path).isFile())hash.update(name.replaceAll('/','\\')).update(readFileSync(path))
  }
  const digest=hash.digest('hex')
  t.diagnostic(digest)
  const record=readFileSync(new URL('../docs/pilot-review.md',import.meta.url),'utf8')
  assert(record.includes('Current candidate `'+digest+'`'),'Snapshot changed. Record the new independent review.')
})

test('each clustering method used the same graphs, seeds and complete trial matrix',()=>{
  const {rows,summary}=read('clustering/overlap.json')
  const methods=['Louvain','Leiden','SLPA','Secondary','LeidenSecondary']
  assert.equal(rows.length,270)
  assert.equal(summary.length,10)
  for(const n of [240,960,2000])for(const noise of [4,16])for(const graph of [12,51,93]){
    const subset=rows.filter(r=>r.n===n&&r.noise===noise&&r.graph===graph)
    assert.equal(new Set(subset.map(r=>r.edges)).size,1)
    for(const method of methods){
      const runs=subset.filter(r=>r.method===method)
      assert.deepEqual(runs.map(r=>r.seed),[17,239,1201])
      assert.deepEqual(runs.map(r=>r.repeat.length),[0,1,2])
      for(const r of runs)for(const x of [r.accuracy,r.arrival,r.overlapF1,...r.repeat])
        assert(Number.isFinite(x)&&x>=0&&x<=1)
    }
  }
  for(const method of methods)for(const noise of [4,16]){
    const match=r=>r.method===method&&r.noise===noise
    const s=summary.find(match)
    for(const k of ['accuracy','arrival','overlap','repeat','ms','peakMiB']){
      assert.equal(s[k],mean(rows.filter(match).flatMap(r=>r[k==='overlap'?'overlapF1':k])))
    }
  }
})

for(const variant of ['confidence','sensitivity'])test(variant+' counts and held-out groups match ranked IDs',()=>{
  const data=read('embeddings/hybrid.json')
  const {model,cutoff,summary,trials,excluded=[],controls,falseBlooms}=read('embeddings/'+variant+'.json')
  assert.deepEqual(excluded,variant==='confidence'?[]:[45])
  const eligible=data.cases.map((_,i)=>i).filter(i=>!excluded.includes(i))
  if(variant==='sensitivity'){
    assert.equal(controls,89)
    for(const r of data.results){
      assert.deepEqual(falseBlooms[r.method],eligible.filter(i=>
        data.cases[i].kind==='control'&&r.rows[i].some(x=>x.score>r.cutoff)))
    }
  }
  const mini=data.results.find(r=>r.method==='MiniLM')
  assert.equal(model,data.model)
  assert.equal(cutoff,mini.cutoff)
  assert.equal(trials.length,75)
  assert.deepEqual(summary.map(r=>r.policy),['baseline','uniform','firstOnly','preserveSingles','keepPairs'])
  for(const {policy,...expected} of summary){
    const totals={}
    const group=trials.filter(r=>r.policy===policy)
    assert.equal(group.length,15)
    assert.deepEqual(group.flatMap(r=>r.test).sort((a,b)=>a-b),eligible)
    for(const {fold,test:ids,gate,second,metrics} of group){
      const counts={question:0,opposite:0,both:0,partial:0,waiting:0,falseBloom:0,wrong:0}
      assert.equal(ids.length,20-(fold===2?excluded.length:0))
      for(const i of ids){
        assert.equal(fold,i<240?Math.floor(i/16):Math.floor((i-240)/4))
        const {targets,kind}=data.cases[i]
        const row=mini.rows[i]
        assert.equal(new Set(row.map(x=>x.id)).size,2)
        assert(row[0].score>=row[1].score)
        const pass=row[0].score>gate||(policy==='keepPairs'&&row[1].score>cutoff)
        const selected=pass?row.slice(0,row[1].score>second?2:1).map(x=>x.id):[]
        const hits=targets.filter(id=>selected.includes(id)).length
        counts.wrong+=selected.length-hits
        if(kind==='control')counts.falseBloom+=Number(selected.length>0)
        else if(kind==='bridge'){
          counts.waiting+=Number(selected.length===0)
          counts.partial+=Number(hits===1)
          counts.both+=Number(hits===2)
        }else counts[kind]+=hits
      }
      assert.deepEqual(counts,metrics)
      for(const [key,value] of Object.entries(counts))totals[key]=(totals[key]??0)+value
    }
    assert.deepEqual(totals,expected)
  }
})
