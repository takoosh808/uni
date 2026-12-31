import { PGlite } from '@electric-sql/pglite'
import { vector } from '@electric-sql/pglite-pgvector'
import { connect, Index } from '@lancedb/lancedb'
import assert from 'node:assert/strict'

const db = new PGlite({ extensions: { vector } })
const lance = await connect('memory://')
let seed = 20261229
function row(id) {
  const values = Array.from({length: 64}, (_, axis) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return Math.fround((seed / 2 ** 32 - 0.5) + (axis === id % 64 ? 1.8 : 0))
  })
  return {id, visible: id % 5 !== 0, vector: values}
}

const query = 'SELECT id FROM thoughts WHERE visible ORDER BY embedding <=> $1::vector LIMIT 10'
const pg = async v => (await db.query(query, [JSON.stringify(v)])).rows.map(r => r.id)
const queries = Array.from({length: 110}, (_, i) => row(i).vector)
const round = x => Math.round(x * 1000) / 1000

async function measure(search, reference) {
  const times = [], answers = []
  let hits = 0
  for (const [i, v] of queries.entries()) {
    const start = performance.now()
    const ids = await search(v)
    const elapsed = performance.now() - start
    assert.equal(ids.length, 10)
    assert.equal(new Set(ids).size, 10)
    assert(ids.every(id => Number.isInteger(id) && id % 5 !== 0))
    if (i >= 10) {
      times.push(elapsed)
      if (reference) hits += ids.filter(id => reference[i].includes(id)).length
    }
    answers.push(ids)
  }
  times.sort((a,b) => a-b)
  return { answers, stats: {p50Ms: round(times[49]), p95Ms: round(times[94]), recallAt10: reference ? hits / 1000 : 1} }
}

async function trial(size) {
  await db.exec('CREATE TABLE thoughts (id int PRIMARY KEY, visible boolean, embedding vector(64))')
  const data = []
  for (let i = 0; i < size; i += 1000) {
    const rows = Array.from({ length: 1000 }, (_, j) => row(i+j))
    const csv = rows.map(r => [r.id, r.visible, JSON.stringify(r.vector)].join('\t')).join('\n')
    await db.exec("COPY thoughts FROM '/dev/blob'", {blob: new Blob([csv])})
    data.push(...rows)
  }
  const table = await lance.createTable('thoughts' + size, data)
  data.length = 0
  assert.equal(await table.countRows(), size)
  assert.equal(+(await db.query('SELECT count(*) AS n FROM thoughts')).rows[0].n, size)
  const partitions = size === 10000 ? 64 : 256
  const lanceQuery = (probes, v) => {
    const q = table.vectorSearch(v).distanceType('cosine').where('visible = true').select(['id', '_distance']).limit(10)
    return probes ? q.nprobes(probes) : q.bypassVectorIndex()
  }
  const lanceSearch = probes => async v => {
    const rows = await lanceQuery(probes, v).toArray()
    return rows.map(r => Number(r.id))
  }
  const exact = await measure(pg)
  const compare = async search => (await measure(search, exact.answers)).stats
  const stats = {size, partitions, pgExact: exact.stats, lanceExact: await compare(lanceSearch())}
  assert(stats.lanceExact.recallAt10 >= 0.999)
  await db.exec('CREATE INDEX nearby ON thoughts USING ivfflat (embedding vector_cosine_ops) WITH (lists=' + partitions + ')')
  await table.createIndex('vector', {config: Index.ivfFlat({distanceType:'cosine',numPartitions:partitions})})
  assert.equal((await table.listIndices()).length, 1)
  await db.exec('SET enable_seqscan=off')
  stats.indexed = []
  for (const probes of [1, 8, 32]) {
    await db.exec('SET ivfflat.probes=' + probes)
    const plan = await db.query('EXPLAIN ' + query, [JSON.stringify(queries[0])])
    assert(JSON.stringify(plan.rows).includes('Index Scan using nearby'))
    assert.match(await lanceQuery(probes, queries[0]).explainPlan(), /ANNIvfPartition/)
    stats.indexed.push({probes, pg: await compare(pg), lance: await compare(lanceSearch(probes))})
  }
  await db.exec('DROP TABLE thoughts; RESET enable_seqscan')
  table.close()
  return stats
}

try {
  await db.exec('CREATE EXTENSION vector')
  const results = []
  for (const size of [10000, 100000]) {
    results.push(await trial(size))
    console.error('Completed', size)
  }
  console.log(JSON.stringify({node:process.version, results}, null, 2))
} finally {
  lance.close()
  await db.close()
}
