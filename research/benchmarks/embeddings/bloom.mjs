import assert from 'node:assert/strict'
import {readFileSync, writeFileSync} from 'node:fs'
import {digest, embed, session} from './minilm.mjs'

const prior = JSON.parse(readFileSync('results.json','utf8'))
assert.equal(prior.modelSha256, digest('model.onnx'))
assert.equal(prior.vocabSha256, digest('vocab.txt'))
const cutoff = (Math.max(...prior.miniLM.noMatch.map(q => q.top3[0][1])) +
  Math.min(...prior.miniLM.tests.map(q => q.top3[0][1]))) / 2

const topics = [
  ['transit','free public buses reduce road traffic','can fare removal ease congestion','free buses will not reduce traffic'],
  ['pollination','insects improve fruit harvests by moving pollen','do bees help apple trees produce crops','pollinating insects do not increase fruit yields'],
  ['programming','python is a good first programming language','should beginners learn to code in python','python is a poor language for novice programmers'],
  ['finance','banks should lower interest rates on loans','should borrowing money become cheaper','banks must raise loan interest rates'],
  ['tides','lunar gravity is the main cause of ocean tides','why does the moon affect sea levels','the moon does not cause ocean tides'],
  ['privacy','online platforms should encrypt private messages','should chat apps keep conversations confidential','private messages online should never be encrypted'],
  ['diet','eating more fiber supports gut health','does dietary fibre help digestion','adding fiber to meals does nothing for gut health'],
  ['construction','wooden buildings can store carbon for decades','does timber construction lock away atmospheric carbon','wooden buildings cannot store carbon for long'],
  ['wind','offshore wind turbines threaten migrating birds','can wind farms at sea harm flying wildlife','migrating birds face no danger from offshore turbines'],
  ['housing','rent controls increase the supply of affordable apartments','does capping rents make more flats available','rent controls shrink the supply of affordable homes'],
  ['astronomy','a larger telescope mirror collects more light','does aperture affect how many photons reach a telescope','a larger mirror does not gather extra light in a telescope'],
  ['culture','public museums should offer free admission','should galleries charge visitors for entry','public museums should charge visitors admission']
]
const controls = {
  ambiguity: ['python snakes eat rodents','erosion of river banks','how to wind a pocket watch',
    'how to clean a bathroom mirror','how to tie a wooden bow','a free software message bus',
    'how to store fruit for winter','fiber optic internet cables','how does the human mind process interest',
    'rental control for a television remote','how to encrypt a hard drive partition','public speaking anxiety'],
  unrelated: ['medieval pottery patterns','volcanic ash formation','sourdough starter recipes',
    'violin string tuning','why do cats purr','how to fold origami cranes','can grapes grow in sand',
    'knitting a scarf','how to repair a punctured tyre','the rules of chess','why do zebras have stripes','the origins of ballet']
}
const bridges = [
  [['finance','housing'], 'can cheaper bank loans increase the supply of affordable rental housing'],
  [['construction','housing'], 'could wooden apartment buildings store carbon while keeping rents low'],
  [['tides','wind'], 'how do changing ocean tides affect offshore wind farms'],
  [['privacy','programming'], 'can beginners implement private message encryption in python'],
  [['transit','culture'], 'should public buses and museums both offer free entry'],
  [['pollination','diet'], 'do insects pollinate the fruits we eat for dietary fiber']
]
const cases = topics.flatMap(([id,,question,opposite]) => [
  {group:'question', text:question, target:id},
  {group:'opposite', text:opposite, target:id}
])
for (const [group, texts] of Object.entries(controls)) {
  for (const text of texts) cases.push({group, text, target:null})
}
const corpus = [
  ...topics.map(([id,text])=>({id,text,visible:true})),
  ...cases.map(({text},i)=>({id:'hidden'+i,text,visible:false}))
]
const visible = corpus.filter(item=>item.visible)
assert.equal(visible.length, topics.length)
const oldTexts = [...prior.miniLM.tests, ...prior.miniLM.noMatch].map(q=>q.query)
assert(cases.every(q=>!oldTexts.includes(q.text)))
async function unit(text) {
  const vector = await embed(text)
  const norm = Math.hypot(...vector)
  return vector.map(x=>x/norm)
}
try {
  const index = []
  for (const {id,text} of visible) index.push({id,vector:await unit(text)})
  async function rank(text) {
    const q = await unit(text)
    const scores = index.map(({id,vector})=>({
      id, score:vector.reduce((s,x,i)=>s+x*q[i],0)
    })).sort((a,b)=>b.score-a.score)
    assert(scores.every(row=>!row.id.startsWith('hidden') && Number.isFinite(row.score)))
    return scores
  }
  for (const item of cases) item.best = (await rank(item.text))[0]
  const multi = []
  for (const [targets,text] of bridges) {
    const top = (await rank(text)).slice(0,2)
    multi.push({targets,text,top})
  }
  const policies = [0, cutoff, 0.5, 0.65].map(threshold=>{
    const groups = {}
    for (const {group,target,best} of cases) {
      const outcome = groups[group] ??= {total:0,correctLink:0,wrongLink:0,waiting:0}
      outcome.total++
      if (best.score<=threshold) outcome.waiting++
      else if (target===best.id) outcome.correctLink++
      else outcome.wrongLink++
    }
    const links = multi.map(({targets,top})=>top.filter(r=>r.score>threshold).map(r=>targets.includes(r.id)))
    const bridge = {
      both:links.filter(r=>r.length===2 && r.every(Boolean)).length,
      correct:links.flat().filter(Boolean).length,
      wrong:links.flat().filter(match=>!match).length,
      waiting:links.filter(r=>!r.length).length
    }
    return {threshold,groups,bridge}
  })
  writeFileSync('bloom-results.json',JSON.stringify({
    modelSha256:prior.modelSha256, hiddenExcluded:corpus.length-visible.length,
    topics:topics.map(([id,text])=>({id,text})), policies, cases, multi
  },null,2)+'\n')
  console.log(JSON.stringify(policies))
} finally {
  await session.release()
}
