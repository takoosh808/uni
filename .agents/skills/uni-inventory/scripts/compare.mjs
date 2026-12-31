import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { lstatSync, mkdtempSync, readFileSync, realpathSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'

const dir = mkdtempSync(join(tmpdir(), 'uni-inventory-'))
const save = (name, data) => writeFileSync(join(dir, name), data, { mode: 0o600 })
const header = '"Path","Bytes","SHA256","Review","PatternHit","MatchesSnapshot"'
const quote = value => '"' + String(value).replaceAll('"', '""') + '"'
const bool = value => value ? 'True' : 'False'
function review(path) {
  if (/^uni-.*(png|prompt\.md)$/i.test(path)) return 'Asset rights and prompt review'
  if (/^(\.agents|\.codex|\.github|AGENTS)/i.test(path)) return 'Automation and permissions'
  if (/^(docs\/|handoff|uni-research)/i.test(path)) return 'Editorial and disclosure review'
  return /^research\//i.test(path) ? 'Research data and dependencies' : 'Source and dependencies'
}
function compare() {
  const git = (...args) => execFileSync('git', ['--no-optional-locks', ...args], {
    encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'],
  })
  if (git('rev-parse', '--show-prefix').trim() || process.argv.length !== 3)
    throw Error('Run compare.mjs <baseline.csv> from the repository root')
  const baseline = readFileSync(process.argv[2], 'utf8')
  save('baseline.csv', baseline)
  const lines = baseline.replace(/^\uFEFF/, '').trimEnd().split(/\r?\n/)
  if (lines.shift() !== header || !lines.length) throw Error('Invalid header or empty inventory')
  const old = new Map()
  for (const line of lines) {
    const match = /^"((?:[^"]|"")+)","(\d+)","([a-f0-9]{64})","[^"]+","(True|False)","(True|False)"$/i.exec(line)
    if (!match) throw Error('Invalid inventory row')
    const path = match[1].replaceAll('""', '"')
    if (old.has(path) || /(^\/|\\|^[a-z]:|(^|\/)\.\.?($|\/))/i.test(path)) throw Error('Invalid or duplicate path')
    old.set(path, { bytes: Number(match[2]), hash: match[3].toUpperCase(), confirmed: match[5] === 'True' })
  }
  const added = [], changed = [], hits = [], rows = [header]
  const paths = git('ls-files', '-co', '--exclude-standard', '--deduplicate', '-z').split('\0').filter(Boolean)
  const pattern = /C:[\\/]+Users|\/home\/|BEGIN\s.*PRIVATE KEY|gh[pousr]_[A-Za-z0-9]{20}|sk-[A-Za-z0-9_-]{24}|AKIA[A-Z0-9]{16}/i
  for (const path of paths) {
    const prior = old.get(path)
    if (!lstatSync(path, { throwIfNoEntry: false })) continue
    if (/[\r\n\uFFFD]/.test(path) || !lstatSync(path).isFile() || realpathSync(path) !== resolve(path))
      throw Error('Unsupported file ' + path)
    const data = readFileSync(path)
    const hash = createHash('sha256').update(data).digest('hex').toUpperCase()
    const same = prior?.hash === hash && prior.bytes === data.length
    if (!prior) added.push(path)
    else if (!same) changed.push(path)
    const hit = !/\.png$/i.test(path) && pattern.test(data.toString())
    if (hit) hits.push(path)
    rows.push([path, data.length, hash, review(path), bool(hit), bool(same && prior.confirmed)].map(quote).join(','))
    old.delete(path)
  }
  const missing = [...old.keys()]
  save('current.csv', '\uFEFF' + rows.join('\r\n') + '\r\n')
  save('details.json', JSON.stringify({ added, changed, missing, hits }, null, 2))
  process.exitCode = added.length + changed.length + missing.length ? 1 : 0
  console.log(rows.length - 1, 'files | added', added.length, 'changed', changed.length,
    'missing', missing.length, 'hits', hits.length, '|', dir)
}
try {
  compare()
} catch (error) {
  save('error.log', error.stack + '\n' + (error.stderr ?? ''))
  console.error('Inventory incomplete |', dir)
  process.exitCode = 2
}
