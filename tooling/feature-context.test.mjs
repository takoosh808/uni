import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { checkContext, requiresContext } from './feature-context.mjs'

const sample = readFileSync(new URL('../research/benchmarks/storage/context.md', import.meta.url), 'utf8')
const check = body => checkContext(Buffer.from(body), 'context.md', 328)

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
