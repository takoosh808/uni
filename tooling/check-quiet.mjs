import { closeSync, mkdirSync, openSync, readFileSync } from 'node:fs'
import { spawnSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const log = join(tmpdir(), 'uni-verification', Date.now() + '-' + process.pid + '.log')
mkdirSync(join(tmpdir(), 'uni-verification'), { recursive: true })
const fd = openSync(log, 'wx', 0o600)
const windows = process.platform === 'win32'
const result = spawnSync(windows ? 'cmd.exe' : 'pnpm',
  windows ? ['/d', '/c', 'pnpm.cmd check'] : ['check'],
  { cwd: root, stdio: ['inherit', fd, fd] })
closeSync(fd)
process.exitCode = result.status ?? 1
if (process.exitCode) {
  if (result.error) console.error(result.error.message)
  console.error(readFileSync(log, 'utf8').trim().split(/\r?\n/).slice(-18).join('\n').slice(-2000))
}
console.log('pnpm check ' + (process.exitCode ? 'FAILED' : 'passed') + ' | ' + log)
