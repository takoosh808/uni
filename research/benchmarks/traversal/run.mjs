import { DatabaseSync } from 'node:sqlite'
import assert from 'node:assert/strict'
import { writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { DirectedGraph } from 'graphology'

const require = createRequire(import.meta.url)
const results = {
  node: process.version, sqlite: process.versions.sqlite,
  graphology: require('./node_modules/graphology/package.json').version,
  platform: process.platform, arch: process.arch, runs: []
}

for (const size of [1000, 10000, 100000]) {
  const db = new DatabaseSync(':memory:')
  const graph = new DirectedGraph()
  db.exec('CREATE TABLE node(id INTEGER PRIMARY KEY, visible INTEGER); CREATE TABLE edge(src INTEGER, dst INTEGER, PRIMARY KEY(src,dst)) WITHOUT ROWID; BEGIN')
  const add = db.prepare('INSERT INTO node VALUES (?,?)')
  const link = db.prepare('INSERT INTO edge VALUES (?,?)')
  const visible = id => id % 7 !== 0
  const children = id => [1, 11, 37, 83].map(offset => (id * 31 + offset) % size)
  for (let id=0; id<size; id++) {
    graph.addNode(id, { visible: visible(id) })
    add.run(id, Number(visible(id)))
  }
  for (let id=0; id<size; id++) {
    for (const dest of children(id)) {
      graph.addEdge(id,dest)
      link.run(id,dest)
    }
  }
  db.exec('COMMIT')
  const query = db.prepare(`SELECT DISTINCT c.id FROM node a
    JOIN edge f ON f.src=a.id JOIN node b ON b.id=f.dst
    JOIN edge s ON s.src=b.id JOIN node c ON c.id=s.dst
    WHERE a.id=? AND a.visible AND b.visible AND c.visible AND c.id<>a.id ORDER BY c.id`)
  const sort = ids => [...new Set(ids)].sort((a,b)=>a-b)
  const allowed = id => graph.getNodeAttribute(id,'visible')
  const methods = {
    sqlite: id => query.all(id).map(row=>row.id),
    graphology: id => allowed(id) ? sort(graph.outNeighbors(id).filter(allowed)
      .flatMap(mid=>graph.outNeighbors(mid)).filter(allowed).map(Number).filter(n=>n!==id)) : []
  }
  if (size === 1000) {
    for (const id of [-1,-2,-3,-4,-5,-6,-7]) {
      graph.addNode(id,{visible:visible(id)})
      add.run(id,Number(visible(id)))
    }
    for (const [a,b] of [[-1,-2],[-1,-3],[-2,-4],[-3,-4],[-2,-1],[-2,-7],[-1,-7],[-7,-5],[-6,-2]]) {
      graph.addEdge(a,b)
      link.run(a,b)
    }
    results.correctness = {}
    for (const [name,queryIds] of Object.entries(methods)) {
      const checks = {convergenceAndCycle:queryIds(-1),hiddenRoot:queryIds(-7),visibleControl:queryIds(-6)}
      assert.deepEqual(checks,{convergenceAndCycle:[-4],hiddenRoot:[],visibleControl:[-4,-1]},name)
      results.correctness[name] = checks
    }
    db.exec('DELETE FROM edge WHERE src < 0; DELETE FROM node WHERE id < 0')
    for (const id of [-1,-2,-3,-4,-5,-6,-7]) graph.dropNode(id)
  }
  const samples = {sqlite:[],graphology:[]}
  let hiddenRoots = 0
  let visiblePaths = 0
  for (let i=0; i<220; i++) {
    const root = (i*97)%size
    const expected = visible(root) ? sort(children(root).filter(visible).flatMap(children)
      .filter(id=>visible(id)&&id!==root)) : []
    if(i>=20) {
      if(!visible(root)) hiddenRoots++
      visiblePaths+=expected.length
    }
    const keys = Object.keys(methods)
    for(const key of i%2 ? keys.reverse() : keys) {
      const begin = performance.now()
      const actual = methods[key](root)
      const duration = performance.now()-begin
      assert.deepEqual(actual,expected)
      if(i>=20) samples[key].push(duration)
    }
  }
  assert(hiddenRoots>0 && visiblePaths>0)
  const row = {size,edges:graph.size,queries:200,hiddenRoots,returnedIds:visiblePaths}
  for(const [key,times] of Object.entries(samples)) {
    times.sort((a,b)=>a-b)
    row[key]={p50Ms:+times[99].toFixed(6),p95Ms:+times[189].toFixed(6)}
  }
  results.runs.push(row)
  db.close()
}
writeFileSync('results.json', JSON.stringify(results,null,2)+'\n')

