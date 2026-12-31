import assert from 'node:assert/strict'
import { isUtf8 } from 'node:buffer'

export function requiresContext(dir) {
  return /(?:^|\/)features\/[^/]+\/$/.test(dir) || /^research\/benchmarks\/[^/]+\/$/.test(dir)
}

export function checkContext(bytes, file, lastId) {
  assert(bytes.length <= 1024, 'Over budget: ' + file)
  assert(isUtf8(bytes), 'Invalid UTF-8: ' + file)
  const body = bytes.toString('utf8').replace(/^\uFEFF/, '')
  const lines = body.split(/\r?\n/).filter(line => line.trim())
  const fields = ['Purpose', 'Requirements', 'Interfaces', 'Status', 'Verification', 'Constraints']
  for (const field of fields) {
    const matches = lines.filter(line => line.startsWith(field + ': '))
    assert(matches.length === 1 && matches[0].slice(field.length + 2).trim(), file + ': expected one ' + field)
  }
  assert.equal(lines.length, fields.length, file + ': unexpected field')
  const ids = lines.find(line => line.startsWith('Requirements: ')).slice(14).split(/,\s*/)
  for (const id of ids) {
    assert(/^Q[1-9]\d*$/.test(id) && Number(id.slice(1)) <= lastId, file + ': invalid requirement ' + id)
  }
  return body
}
