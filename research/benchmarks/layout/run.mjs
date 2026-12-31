import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'

function random(seed) {
  return () => ((seed = (Math.imul(seed,1664525)+1013904223) >>> 0) / 4294967296)
}

function hierarchy(parents) {
  const children = parents.map(() => [])
  parents.forEach((parent,id) => { if (id) children[parent].push(id) })
  let column = 0
  const points = []
  function visit(id,depth) {
    const xs = children[id].map(child => visit(child,depth+1))
    const x = xs.length ? (xs[0]+xs.at(-1))/2 : column++ * 24
    points[id] = [x,depth*60]
    return x
  }
  visit(0,0)
  return points
}

function force(parents,seed,previous=[]) {
  const rng = random(seed)
  const p = parents.map((parent,i) => {
    const angle = rng()*Math.PI*2
    const radius = previous.length ? 40 : 300*rng()
    const [x,y] = previous[parent] ?? [0,0]
    return previous[i]?.slice() ?? [x+radius*Math.cos(angle), y+radius*Math.sin(angle)]
  })
  const rounds = previous.length ? 40 : 120
  for(let t=0;t<rounds;t++) {
    const deltas = p.map(([x,y])=>[-x*.003,-y*.003])
    for(let i=1;i<p.length;i++) {
      for(let j=0;j<i;j++) {
        const x=p[i][0]-p[j][0], y=p[i][1]-p[j][1]
        const squared = Math.max(0.01,x*x+y*y)
        const repel = 15000/(squared*Math.sqrt(squared))
        const pull = parents[i]===j ? .2*(1-40/Math.sqrt(squared)) : 0
        const f = repel-pull
        deltas[i][0]+=x*f
        deltas[i][1]+=y*f
        deltas[j][0]-=x*f
        deltas[j][1]-=y*f
      }
    }
    deltas.forEach(([x,y],i)=>{
      const step = Math.min(previous[i] ? .25 : 1,12*(1-t/rounds)/Math.max(.001,Math.hypot(x,y)))
      p[i][0]+=step*x
      p[i][1]+=step*y
    })
  }
  return p
}

const distance = ([x,y],[u,v]) => Math.hypot(x-u,y-v)
const quantile = (values,q) => values.toSorted((a,b)=>a-b)[Math.ceil(values.length*q)-1]
const medianEdge = (p,parents) => quantile(p.slice(1).map((point,i)=>distance(point,p[parents[i+1]])),.5)
function measure(before,after,parents) {
  assert.equal(after.length,parents.length)
  for (const point of [...before,...after]) {
    assert.equal(point.length,2)
    assert(point.every(Number.isFinite))
  }
  const n = before.length
  const unit = medianEdge(before,parents)
  assert(unit>0)
  const movement = before.map((point,id)=>distance(point,after[id])/unit)
  const parentDistances = []
  let parentTop5 = 0, closePairs = 0, newClosePairs = 0
  after.forEach((point,id)=>{
    const distances = after.map(other=>distance(point,other))
    for(let j=0;j<id;j++) {
      assert(distances[j]>0)
      if(distances[j]<unit*.25) {
        closePairs++
        if(id>=n) newClosePairs++
      }
    }
    if(id<n) return
    const d = distances[parents[id]]
    parentDistances.push(d/unit)
    if(distances.filter(value=>value<=d).length-1<=5) parentTop5++
  })
  return {
    movementMedian:quantile(movement,.5),movementP95:quantile(movement,.95),
    newParentDistanceMedian:quantile(parentDistances,.5),newParentDistanceP95:quantile(parentDistances,.95),
    parentTop5,totalNew:parentDistances.length,closePairs,newClosePairs
  }
}

function trial(seed) {
  const rng = random(seed)
  const tree = Array.from({length:121},(_,id)=>Math.floor((id-1)/3))
  const parents = tree.concat(Array.from({length:24},()=>Math.floor(rng()*tree.length)))
  assert(parents.slice(1).every((v,i)=>v>=0 && v<=i))
  const initial = force(tree,seed)
  const layered = hierarchy(tree)
  const incremental = measure(initial,force(parents,seed+1,initial),parents)
  assert(incremental.movementP95>0)
  return {
    seed,incremental,
    fresh:measure(initial,force(parents,seed),parents),
    hierarchical:measure(layered,hierarchy(parents),parents)
  }
}

const fixture = [[0,0],[10,0]]
const control = measure(fixture,[...fixture,[20,0]],[-1,0,1])
assert.equal(control.movementP95,0)
assert.equal(control.newParentDistanceMedian,1)
assert.throws(()=>measure(fixture,[...fixture,[0,0]],[-1,0,1]))
assert.throws(()=>measure(fixture,[...fixture,[NaN,0]],[-1,0,1]))
assert.equal(measure(fixture,[...fixture,[11,0]],[-1,0,1]).newClosePairs,1)
const runs = [11,23,47,73,101].map(trial)
assert.deepEqual(runs,runs.map(({seed})=>trial(seed)))
const summary = {}
for(const key of ['incremental','fresh','hierarchical']) {
  const metrics = runs.map(row=>row[key])
  summary[key] = Object.fromEntries(Object.keys(metrics[0]).map(k=>[k,quantile(metrics.map(m=>m[k]),.5)]))
}
writeFileSync(new URL('results.json', import.meta.url), JSON.stringify({node:process.version,summary,runs},null,2)+'\n')
