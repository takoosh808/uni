const {UndirectedGraph}=require('graphology')
const louvain=require('graphology-communities-louvain')
const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const random=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
const pairs=n=>n*(n-1)/2
function ari(x,y){
  assert.equal(x.length,y.length)
  const count=a=>{
    const m=new Map()
    for(const label of a)m.set(label,(m.get(label)||0)+1)
    return [...m.values()].reduce((sum,n)=>sum+pairs(n),0)
  }
  const a=count(x),b=count(y),expected=a*b/pairs(x.length)
  const denom=(a+b)/2-expected
  return denom?(count(x.map((v,i)=>v+':'+y[i]))-expected)/denom:1
}
assert.equal(ari([0,0,1,1],[2,2,3,3]),1)
assert(Math.abs(ari([0,0,1,1],[0,1,0,1])+0.5)<1e-10)
const ids=Array.from({length:240},(_,i)=>i)
const planted=ids.map(i=>Math.floor(i/60))
function generate(seed,noise,bridge){
  const rng=random(seed),g=new UndirectedGraph()
  for(const i of ids)g.addNode(i)
  for(const i of ids)for(let j=0;j<i;j++){
    const same=planted[i]===planted[j]
    const p=same?0.24:noise
    if(rng()<p)g.addEdge(i,j)
  }
  if(bridge)for(let a=0;a<4;a++)for(let j=0;j<60;j++){
    const u=60*a,v=60*((a+1)%4)+j
    if(!g.hasEdge(u,v))g.addEdge(u,v)
  }
  return g
}
function propagate(g,rng){
  const labels=ids.slice(),order=ids.slice()
  for(let k=0;k<100;k++){
    let changed=false
    for(let i=order.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1))
      ;[order[i],order[j]]=[order[j],order[i]]
    }
    for(const i of order){
      const counts=new Map()
      for(const n of g.neighbors(i))counts.set(labels[n],1+(counts.get(labels[n])||0))
      const max=Math.max(...counts.values())
      if(!counts.size||counts.get(labels[i])===max)continue
      const choices=[...counts].filter(([,n])=>n===max)
      labels[i]=choices[Math.floor(rng()*choices.length)][0]
      changed=true
    }
    if(!changed)return labels
  }
  throw Error('label propagation iteration cap')
}
function modularity(g,rng){
  const labels=louvain(g,{rng,randomWalk:true})
  return ids.map(i=>labels[i])
}
const graphSeeds=[12,51,93,311,707],algorithmSeeds=[17,239,1201,4980,89013],rows=[]
for(const noise of [0.005,0.04,0.12])for(const algorithm of [modularity,propagate])for(const graphSeed of graphSeeds){
  const outputs=[]
  for(const bridge of [false,true]){
    const g=generate(graphSeed,noise,bridge)
    const runs=algorithmSeeds.map(s=>algorithm(g,random(s)))
    assert(runs.every(a=>a.length===240&&!a.includes(undefined)))
    const stability=mean(runs.flatMap((r,i)=>runs.slice(i+1).map(q=>ari(q,r))))
    const bridgeAgreement=bridge?mean(runs.map((r,i)=>ari(r,outputs[i]))):null
    rows.push({noise,algorithm:algorithm.name,graphSeed,bridge,edges:g.size,accuracy:mean(runs.map(r=>ari(r,planted))),stability,clusters:mean(runs.map(r=>new Set(r).size)),bridgeAgreement})
    outputs.push(...runs)
  }
}
const summary=[]
for(const key of new Set(rows.map(r=>[r.noise,r.algorithm,r.bridge].join('/')))){
  const part=rows.filter(r=>[r.noise,r.algorithm,r.bridge].join('/')===key)
  const avg=field=>+mean(part.map(r=>r[field])).toFixed(4)
  summary.push({key,ari:avg('accuracy'),stability:avg('stability'),clusters:avg('clusters'),pairedBridgeARI:part[0].bridge?avg('bridgeAgreement'):null})
}
console.table(summary)
writeFileSync('results.json',JSON.stringify({node:process.version,graphSeeds,algorithmSeeds,summary,rows},null,2)+'\n')
