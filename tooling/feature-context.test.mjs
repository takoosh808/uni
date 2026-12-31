import test from 'node:test'
import assert from 'node:assert/strict'
import { readdirSync, readFileSync } from 'node:fs'
import { checkContext, requiresContext } from './feature-context.mjs'

const sample = `Purpose: Example
Requirements: Q1, Q328
Interfaces: Example input
Status: Draft
Verification: Run tests
Constraints: Local only
`
const lastId = 328
const check = body => checkContext(Buffer.from(body), 'context.md', lastId)

test('validate every feature context', () => {
  function inspect(dir) {
    const entries = readdirSync(new URL('../' + dir, import.meta.url), { withFileTypes: true })
    if (requiresContext(dir)) {
      const file = dir + 'context.md'
      assert(entries.some(entry => entry.isFile() && entry.name === 'context.md'), 'Missing ' + file)
      checkContext(readFileSync(new URL('../' + file, import.meta.url)), file, lastId)
    }
    for (const entry of entries) {
      if (entry.isDirectory() && !['.git', '.agents', '.codex', 'docs', 'research', 'node_modules', 'dist', 'build', '.next'].includes(entry.name)) {
        inspect(dir + entry.name + '/')
      }
    }
  }
  inspect('')
})

test('check each feature and benchmark root once', () => {
  for (const dir of ['apps/web/src/features/field/', 'features/field/', 'research/benchmarks/web/']) {
    assert(requiresContext(dir))
  }
  for (const dir of ['docs/', 'src/features/', 'features/field/ui/', 'research/benchmarks/']) {
    assert(!requiresContext(dir))
  }
})

test('accept six fields and enforce UTF-8 byte budget', () => {
  check(sample)
  const full = sample.trimEnd() + ' '.repeat(1024 - Buffer.byteLength(sample.trimEnd()))
  check(full)
  assert.throws(() => check(full.slice(0,-1) + '◎'), /Over budget/)
})

test('reject invalid bytes before decoding', () => {
  assert.throws(() => check(Buffer.concat([Buffer.from(sample.trimEnd()), Buffer.from([255])])), /Invalid UTF-8/)
})

test('reject missing, blank, duplicate and unexpected fields', () => {
  for (const change of ['', 'Status:  ', 'Status: one\nStatus: two', 'Status: one\nNotes: extra']) {
    assert.throws(() => check(sample.replace(/^Status:.*$/m, change)))
  }
})

test('require real decision references', () => {
  for (const id of ['Q0', 'Q999', 'Q1x', 'TBD']) {
    assert.throws(() => check(sample.replace(/^Requirements:.*$/m, 'Requirements: ' + id)))
  }
})
