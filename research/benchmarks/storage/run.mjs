import { PGlite } from '@electric-sql/pglite'
import { vector } from '@electric-sql/pglite-pgvector'
import assert from 'node:assert/strict'

let seed = 20261229
function embedding() {
  return JSON.stringify(Array.from({length: 64}, () => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0
    return (seed / 2 ** 31 - 1).toFixed(5)
  }).map(Number))
}

const db = new PGlite({ extensions: { vector } })
const inputs = Array.from({length: 110}, embedding)
const results = []
const sql = 'SELECT id FROM thought WHERE visible ORDER BY embedding <=> $1::vector LIMIT 10'
async function sample(indexed) {
  const plan = (await db.query('EXPLAIN ' + sql, [inputs[0]])).rows
  assert.equal(JSON.stringify(plan).includes('Index Scan using nearby'), indexed)
  const durations = [], answers = []
  for (const input of inputs) {
    const start = performance.now()
    const {rows} = await db.query(sql, [input])
    durations.push(performance.now() - start)
    const ids = rows.map(row => row.id)
    assert.equal(new Set(ids).size, 10)
    assert(ids.every(id => id % 5 !== 0))
    answers.push(ids)
  }
  const sorted = durations.slice(10).sort((a,b) => a-b)
  return { answers: answers.slice(10), ms: {p50: sorted[49], p95: sorted[94]} }
}

try {
  await db.exec('CREATE EXTENSION vector')
  for (const size of [1000, 10000]) {
    await db.exec('CREATE TABLE thought (id int PRIMARY KEY, visible boolean, embedding vector(64))')
    for (let i = 0; i < size; i += 100) {
      const values = Array.from({length: 100}, (_, j) =>
        '(' + (i+j) + ',' + ((i+j)%5 !== 0) + ",'" + embedding() + "')")
      await db.exec('INSERT INTO thought VALUES ' + values.join(','))
    }
    await db.exec('ANALYZE thought')
    const exact = await sample(false)
    const start = performance.now()
    await db.exec('CREATE INDEX nearby ON thought USING hnsw (embedding vector_cosine_ops)')
    const buildMs = performance.now() - start
    await db.exec('SET enable_seqscan = off')
    const searches = []
    for (const ef of [80, 160, 320]) {
      await db.exec('SET hnsw.ef_search = ' + ef)
      const hnsw = await sample(true)
      const hits = hnsw.answers.reduce((n, ids, i) =>
        n + ids.filter(id => exact.answers[i].includes(id)).length, 0)
      searches.push({ef, hnswMs: hnsw.ms, recallAt10: hits / 1000})
    }
    results.push({size, buildMs, exactMs: exact.ms, searches})
    await db.exec('DROP TABLE thought; RESET enable_seqscan')
  }
  console.log(JSON.stringify({node: process.version, results}, null, 2))
} finally {
  await db.close()
}
