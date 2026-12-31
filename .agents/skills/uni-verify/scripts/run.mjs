import { spawnSync } from 'node:child_process'
import { closeSync, mkdtempSync, openSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const cwd = fileURLToPath(new URL('../../../../', import.meta.url))
const mode = process.argv[2]
const checks = new Map([
  ['full', ['tooling/check-quiet.mjs']],
  ['docs', ['tooling/check-docs.mjs']],
  ['renderer', ['--test', 'tooling/benchmark-evidence.test.mjs']],
])
if (!checks.has(mode) || process.argv.length !== 3) {
  console.error('Usage: run.mjs full|docs|renderer')
  process.exit(2)
}
const args = checks.get(mode)
if (mode === 'full') {
  process.exit(spawnSync(process.execPath, args, { cwd, stdio: 'inherit' }).status ?? 1)
}
const dir = mkdtempSync(join(tmpdir(), 'uni-' + mode + '-'))
const log = join(dir, 'output.log')
const fd = openSync(log, 'wx', 0o600)
const start = Date.now()
const { status, signal, error } = spawnSync(process.execPath, args, {
  cwd, stdio: ['ignore', fd, fd],
})
closeSync(fd)
const record = { cwd, args, start, elapsedMs: Date.now() - start, status, signal, error: error?.message }
writeFileSync(join(dir, 'run.json'), JSON.stringify(record, null, 2))
process.exitCode = status ?? 1
console.log(mode, process.exitCode ? 'FAILED' : 'passed', '|', log)

