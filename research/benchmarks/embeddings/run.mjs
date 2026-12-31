import {writeFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import {digest, embed, ort, session, words} from './minilm.mjs'

const data=[
 ['money','can currency expire','banknotes lose value after a deadline'],
 ['work','does automation replace human workers','robots can displace employees in factories'],
 ['mind','how does sleep affect memory','rest improves recall and learning'],
 ['power','can sunshine generate electricity','solar panels convert sunlight to electrical energy'],
 ['music','why is music linked to mathematics','ratios of sound frequencies explain musical harmony'],
 ['urban','how do trees cool cities','shade from urban forests reduces street temperatures'],
 ['school','does student feedback improve learning','teachers give students feedback on classroom assignments'],
 ['space','why do planets orbit the sun','planets orbit the sun under gravity']
]
const corpus=data.map(([id,,text])=>({id,text,public:true}))
corpus.push({id:'secret',text:data[0][1],public:false})
const allowed=corpus.filter(r=>r.public)
assert.equal(allowed.length,data.length)
assert(!allowed.some(r=>r.id==='secret'))
const dictionary=[...new Set(allowed.flatMap(d=>words(d.text)))]
const lexical=text=>dictionary.map(w=>words(text).filter(k=>k===w).length*(1+Math.log((allowed.length+1)/(1+allowed.filter(d=>words(d.text).includes(w)).length))))
const unrelated = [
  'ceramic glaze firing temperatures',
  'how do bees communicate through dance',
  'how to tune a bicycle derailleur',
  'why sourdough crust splits',
  'how is an ancient manuscript dated',
  'can whales navigate by echolocation',
  'why do glaciers fracture',
  'how are glass beads made'
]
async function evaluate(fn){
  const vectors=[]
  for(const text of [...allowed.map(r=>r.text),...data.map(row=>row[1]),...unrelated]){
    const v=await fn(text)
    const length=Math.hypot(...v)||1
    vectors.push(v.map(x=>x/length))
  }
  const rankQuery = ([target, query], i) => {
    const q=vectors[i+allowed.length]
    const ranked=allowed.map(({id},j)=>({id,score:q.reduce((s,x,k)=>s+x*vectors[j][k],0)})).filter(r=>r.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id))
    assert(!ranked.some(r=>r.id==='secret'))
    const rank=ranked.findIndex(r=>r.id===target)+1
    return {query,target,rank:rank||null,top3:ranked.slice(0,3).map(r=>[r.id,+r.score.toFixed(5)])}
  }
  const tests = data.map(rankQuery)
  const noMatch = unrelated.map((query,i) => rankQuery([null,query],data.length+i))
  const positiveOnUnrelated = noMatch.filter(item => item.top3.length).length
  const mean=f=>tests.reduce((s,r)=>s+f(r.rank),0)/tests.length
  return {noMatch,positiveOnUnrelated,hit1:mean(r=>Number(r===1)),hit3:mean(r=>Number(r>0&&r<=3)),mrr:mean(r=>r?1/r:0),tests}
}
const report={node:process.version,runtime:ort.env.versions.node,modelSha256:digest('model.onnx'),vocabSha256:digest('vocab.txt'),public:allowed.length,privateExcluded:corpus.length-allowed.length,tfidf:await evaluate(lexical),miniLM:await evaluate(embed)}
writeFileSync('results.json',JSON.stringify(report,null,2)+'\n')
await session.release()
