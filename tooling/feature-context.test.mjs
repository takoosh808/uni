import test from 'node:test'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { mkdirSync, mkdtempDisposableSync, readdirSync, readFileSync } from 'node:fs'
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

function validateFeatures(root) {
  function inspect(dir) {
    const entries = readdirSync(join(root, dir), { withFileTypes: true })
    if (requiresContext(dir)) {
      const file = dir + 'context.md'
      assert(entries.some(entry => entry.isFile() && entry.name === 'context.md'), 'Missing ' + file)
      checkContext(readFileSync(join(root, file)), file, lastId)
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue
      const child = dir + entry.name + '/'
      const archive = !dir && ['.git', '.agents', '.codex', 'docs', 'research'].includes(entry.name)
      const generated = ['node_modules', 'dist', 'build', '.next'].includes(entry.name)
      if (requiresContext(child) || !(archive || generated)) inspect(child)
    }
  }
  inspect('')
}

test('validate every feature context', () => {
  validateFeatures(join(import.meta.dirname, '..'))
})

test('reject missing contexts even for features named like excluded directories', t => {
  for (const name of ['docs', 'dist']) {
    const root = mkdtempDisposableSync(join(tmpdir(), 'uni-context-'))
    t.after(() => root.remove())
    mkdirSync(join(root.path, 'apps/web/src/features', name), { recursive: true })
    assert.throws(() => validateFeatures(root.path), { message: 'Missing apps/web/src/features/' + name + '/context.md' })
  }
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
