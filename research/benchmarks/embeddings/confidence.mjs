import assert from 'node:assert/strict'
import {readFileSync,writeFileSync} from 'node:fs'

const file=name=>new URL(name,import.meta.url)
const {cases,results,topics,model}=JSON.parse(readFileSync(file('hybrid.json'),'utf8'))
const {rows,cutoff}=results.find(r=>r.method==='MiniLM')
assert.equal(cases.length,300)
assert.equal(rows.length,cases.length)
const singles=readFileSync(file('fresh.txt'),'utf8').trim().split(/\r?\n/).map(line=>line.split('|'))
const bridges=readFileSync(file('bridges.txt'),'utf8').trim().split(/\r?\n/).map(line=>line.split('|'))
const allFolds=bridges.map((texts,i)=>{
  const pair=singles.slice(i*2,i*2+2)
  pair.forEach(([text],j)=>assert.equal(text,topics[i*2+j].text))
  const queries=new Set([...texts,...pair.flatMap(row=>row.slice(1))])
  const ids=cases.flatMap((q,j)=>queries.has(q.text)?[j]:[])
  assert.equal(ids.length,20)
  assert(ids.every(j=>cases[j].targets.every(t=>Math.floor(t/2)===i)))
  return ids
})
assert.equal(new Set(allFolds.flat()).size,300)
assert.equal(allFolds.flat().length,300)

function evaluate(ids,gate,second,policy){
  const out={question:0,opposite:0,falseBloom:0,wrong:0,both:0,partial:0,waiting:0}
  for(const i of ids){
    const {kind,targets}=cases[i]
    const [a,b]=rows[i]
    const paired=policy==='keepPairs'&&b.score>second
    const links=paired?[a,b]:a.score<=gate?[]:b.score>second?[a,b]:[a]
    const hits=links.filter(x=>targets.includes(x.id)).length
    out.wrong+=links.length-hits
    if(kind==='control')out.falseBloom+=+!!links.length
    else if(kind==='bridge'){
      out.both+=+(hits===2)
      out.partial+=+(hits===1)
      out.waiting+=+!links.length
    }else out[kind]+=hits
  }
  return out
}
const grid=[cutoff,...Array.from({length:100},(_,i)=>i/100).filter(x=>x>cutoff)]
function fit(train,policy){
  const base=evaluate(train,cutoff,cutoff)
  let best={gate:cutoff,second:cutoff,metrics:base}
  for(const gate of grid){
    const second=policy==='uniform'?gate:cutoff
    const metrics=evaluate(train,gate,second,policy)
    if(metrics.both<base.both)continue
    if(policy==='preserveSingles'&&(metrics.question<base.question||metrics.opposite<base.opposite))continue
    const prev=best.metrics
    if(metrics.falseBloom<prev.falseBloom||
      (metrics.falseBloom===prev.falseBloom&&metrics.wrong<prev.wrong))best={gate,second,metrics}
  }
  return best
}
function calculate(excluded){
  const folds=allFolds.map(ids=>ids.filter(i=>!excluded.includes(i)))
  const trials=[],summary=[]
  for(const policy of ['baseline','uniform','firstOnly','preserveSingles','keepPairs']){
    const totals={}
    for(const [fold,test] of folds.entries()){
      const train=folds.filter((_,i)=>i!==fold).flat()
      const {gate,second}=policy==='baseline'?{gate:cutoff,second:cutoff}:fit(train,policy)
      const metrics=evaluate(test,gate,second,policy)
      trials.push({policy,fold,test,gate,second,metrics})
      for(const [key,value] of Object.entries(metrics))totals[key]=(totals[key]??0)+value
    }
    summary.push({policy,...totals})
  }
  const controls=folds.flat().filter(i=>cases[i].kind==='control')
  const falseBlooms=Object.fromEntries(results.map(r=>[r.method,controls.filter(i=>r.rows[i][0].score>r.cutoff)]))
  return {node:process.version,model,cutoff,summary,trials,controls:controls.length,excluded,falseBlooms}
}
const {node,model:hash,cutoff:base,summary,trials}=calculate([])
const original={node,model:hash,cutoff:base,summary,trials}
assert.deepEqual(original.summary[0],{policy:'baseline',question:75,opposite:55,falseBloom:5,wrong:18,both:50,partial:9,waiting:1})
assert.equal(cases[45].kind,'control')
assert.equal(cases[45].text,'late fees at libraries')
const sensitivity=calculate([45])
assert.equal(sensitivity.controls,89)
for(const [name,result] of [['confidence',original],['sensitivity',sensitivity]]){
  console.table(result.summary)
  writeFileSync(file(name+'.json'),JSON.stringify(result,null,2)+'\n')
}
