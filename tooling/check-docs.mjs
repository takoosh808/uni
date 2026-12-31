import { readFileSync, readdirSync, statSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import assert from 'node:assert/strict'
import { checkContext, requiresContext } from './feature-context.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = path => readFileSync(resolve(root, path), 'utf8')
const ranges = JSON.parse(read('docs/decisions/index.json'))
const register = read('docs/decisions/decision-register.md')
let next = 1
for (const { first, last, path } of ranges) {
  assert.equal(first, next, path)
  const body = read('docs/' + path)
  for (const [, anchor, id] of body.matchAll(/<a id="q(\d+)"><\/a>\*\*Q(\d+)\*\* /g)) {
    assert.equal(anchor, id, path)
    assert.equal(Number(id), next++, path)
    assert(register.includes('[Q' + id + '](../' + path + '#q' + id + ')'), 'Missing Q' + id)
  }
  assert.equal(last, next - 1, path)
}
assert.equal(next, 329)
const seen = new Map()
let links = 0
function inspect(dir = '') {
  const entries = readdirSync(resolve(root, dir), { withFileTypes: true })
  if (requiresContext(dir)) {
    assert(entries.some(entry => entry.isFile() && entry.name === 'context.md'), 'Missing ' + dir + 'context.md')
  }
  for (const entry of entries) {
    const file = dir + entry.name
    if (entry.isDirectory()) {
      if (!['.git', 'node_modules', 'dist', 'build', '.next'].includes(entry.name)) inspect(file + '/')
      continue
    }
    if (!entry.isFile() || !file.endsWith('.md')) continue
    const body = entry.name === 'context.md'
      ? checkContext(readFileSync(resolve(root, file)), file, next - 1)
      : read(file)
    const instruction = /^(AGENTS(\.override)?|copilot-instructions|.+\.instructions)\.md$/.test(entry.name)
    const budget = instruction ? 2048 : { 'assignment.md': 4096, 'handoff.md': 1024, 'verification-summary.md': 2048 }[entry.name]
    if (budget) assert(Buffer.byteLength(body) <= budget, 'Over budget: ' + file)
    if (instruction) {
      for (const line of body.split(/\r?\n/)) {
        const key = line.trim().toLowerCase().replace(/\s+/g, ' ')
        if (!key || key.startsWith('#')) continue
        assert(!seen.has(key), 'Duplicate instruction: ' + file + ' and ' + seen.get(key))
        seen.set(key, file)
      }
    }
    for (const [, id] of body.matchAll(/\bQ(\d+)\b/g)) {
      assert(+id > 0 && +id < next, 'Unknown Q' + id + ' in ' + file)
    }
    for (const [, target] of body.matchAll(/\]\((?![a-z]+:)([^)]+)\)/gi)) {
      const [path, anchor] = target.split('#')
      const dest = path ? resolve(root, dirname(file), path) : resolve(root, file)
      statSync(dest)
      if (/^q\d+$/.test(anchor)) assert(read(dest).includes('id="' + anchor + '"'), target)
      links++
    }
  }
}
inspect()
console.log(next - 1, 'decisions,', ranges.length, 'modules,', links, 'local links. Instruction checks passed.')
