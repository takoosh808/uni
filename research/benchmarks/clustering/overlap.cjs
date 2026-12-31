const {Graph,leiden}=require('leiden-ts')
const {UndirectedGraph}=require('graphology')
const louvain=require('graphology-communities-louvain')
const assert=require('node:assert/strict')
const {writeFileSync}=require('node:fs')
const random=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296)
const range=n=>Array.from({length:n},(_,i)=>i)
const mean=a=>a.reduce((s,x)=>s+x,0)/a.length
const shared=(a,b)=>a.some(x=>b.includes(x))
function fixture(n,noise,seed){
  const rng=random(seed), groups=Math.floor(n/60)
  const truth=range(n+n/10).map(i=>{
    const primary=i%groups
    return Math.floor(i/groups)%10===0?[primary,(primary+1)%groups]:[primary]
  })
  const edges=[]
  for(let i=0;i<truth.length;i++)for(let j=0;j<i;j++){
    if(rng()<(shared(truth[i],truth[j])?.24:noise/(n-n/groups)))edges.push([i,j])
  }
  return {truth,edges}
}
function neighbors(n,edges){
  const lists=range(n).map(()=>[])
  for(const [i,j] of edges){lists[i].push(j);lists[j].push(i)}
  return lists
}
function counts(labels){
  const m=new Map()
  for(const x of labels)m.set(x,(m.get(x)||0)+1)
  return [...m].sort((a,b)=>b[1]-a[1])
}
function slpa(adj,rng){
  const order=range(adj.length),memory=order.map(i=>[i])
  const sample=a=>a[Math.floor(rng()*a.length)]
  for(let t=0;t<30;t++){
    for(let i=order.length-1;i>0;i--){
      const j=Math.floor(rng()*(i+1))
      ;[order[i],order[j]]=[order[j],order[i]]
    }
    for(const i of order){
      const votes=counts(adj[i].map(j=>sample(memory[j])))
      if(votes.length)memory[i].push(sample(votes.filter(v=>v[1]===votes[0][1]))[0])
    }
  }
  return memory.map(a=>counts(a).filter(([,v],i)=>!i||v>=.2*a.length).map(([x])=>x))
}
function cluster(name,n,edges,seed){
  if(name==='Leiden'||name==='LeidenSecondary'){
    const labels=leiden(Graph.fromEdgeList(n,edges),{seed}).partition.assignments
    return name==='Leiden'?Array.from(labels,x=>[x]):secondary(n,edges,labels)
  }
  if(name==='SLPA')return slpa(neighbors(n,edges),random(seed))
  const g=new UndirectedGraph()
  for(let i=0;i<n;i++)g.addNode(i)
  for(const [i,j] of edges)g.addEdge(i,j)
  const labels=louvain(g,{rng:random(seed),randomWalk:true})
  if(name==='Louvain')return range(n).map(i=>[labels[i]])
  return secondary(n,edges,labels)
}
function secondary(n,edges,labels){
  return neighbors(n,edges).map((list,i)=>{
    const other=counts(list.map(j=>labels[j])).find(([x])=>x!==labels[i])
    return other&&other[1]>=.30*list.length?[labels[i],other[0]]:[labels[i]]
  })
}
function pairs(labels,n){
  const bits=new Uint8Array(n*(n-1)/2)
  const members=new Map()
  for(let i=0;i<n;i++)for(const x of labels[i]){
    assert(Number.isInteger(x))
    if(!members.has(x))members.set(x,[])
    const prior=members.get(x)
    for(const j of prior)bits[i*(i-1)/2+j]=1
    prior.push(i)
  }
  return bits
}
function score(a,b){
  assert.equal(a.length,b.length)
  let hits=0,total=0
  for(let i=0;i<a.length;i++){hits+=a[i]&b[i];total+=a[i]+b[i]}
  return total?2*hits/total:1
}
assert.equal(score(pairs([[1],[1,2],[2]],3),pairs([[0],[0],[1]],3)),2/3)
const rows=[]
for(const method of ['Louvain','Leiden','SLPA','Secondary','LeidenSecondary']){
  if(!process.argv[2]){
    const raw=require('node:child_process').execFileSync(process.execPath,[__filename,method],{encoding:'utf8'})
    rows.push(...JSON.parse(raw))
    continue
  }
  if(method!==process.argv[2])continue
  for(const n of [240,960,2000])for(const noise of [4,16])for(const graph of [12,51,93]){
    const {truth,edges}=fixture(n,noise,graph)
    const initial=edges.filter(([i])=>i<n),target=pairs(truth,n),prior=[]
    for(const seed of [17,239,1201]){
      const start=performance.now()
      const labels=cluster(method,n,initial,seed)
      const ms=performance.now()-start
      assert.equal(labels.length,n)
      const predicted=pairs(labels,n)
      const grown=pairs(cluster(method,truth.length,edges,seed),n)
      const overlap=labels.map(a=>+(a.length>1))
      rows.push({method,n,noise,graph,seed,ms,edges:initial.length,
        accuracy:score(target,predicted),arrival:score(predicted,grown),
        repeat:prior.map(p=>score(p,predicted)),
        overlapF1:score(truth.slice(0,n).map(a=>+(a.length>1)),overlap)})
      prior.push(predicted)
    }
  }
  for(const row of rows)row.peakMiB=process.resourceUsage().maxRSS/1024
}
if(process.argv[2])console.log(JSON.stringify(rows))
else{
  assert.equal(rows.length,270)
  const summary=[]
  for(const method of new Set(rows.map(r=>r.method)))for(const noise of [4,16]){
    const part=rows.filter(r=>r.method===method&&r.noise===noise)
    const avg=k=>+mean(part.flatMap(r=>r[k])).toFixed(4)
    summary.push({method,noise,accuracy:avg('accuracy'),overlap:avg('overlapF1'),repeat:avg('repeat'),arrival:avg('arrival'),ms:avg('ms'),peakMiB:avg('peakMiB')})
  }
  console.table(summary)
  writeFileSync('overlap.json',JSON.stringify({node:process.version,summary,rows},null,2)+'\n')
}
