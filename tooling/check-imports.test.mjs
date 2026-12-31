import assert from 'node:assert/strict'
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join } from 'node:path'
import test from 'node:test'
import { checkImports } from './check-imports.mjs'

function project(t) {
  const root = mkdtempSync(join(tmpdir(), 'uni-imports-'))
  t.after(() => rmSync(root, { recursive: true, force: true }))
  function write(path, content) {
    const file = join(root, path)
    mkdirSync(dirname(file), { recursive: true })
    writeFileSync(file, content)
  }
  for (const workspace of ['apps/web', 'packages/domain']) {
    write(workspace + '/tsconfig.json', JSON.stringify({
      compilerOptions: {
        moduleResolution: 'Bundler',
        paths: {
          '@/*': ['../../apps/web/src/*'],
          domain: ['../../packages/domain/src'],
          view: ['../../apps/web/src/features/a/ui'],
          framework: ['../../node_modules/@types/react/index.d.ts'],
        },
      },
      include: ['src'],
    }))
  }
  write('node_modules/@types/react/index.d.ts', 'export declare const version: string')
  const web = (path, code) => write('apps/web/src/' + path + '.ts', code)
  const domain = code => write('packages/domain/src/index.ts', code)
  domain('export type Id = string')
  web('app/main', 'import "@/features/a"')
  web('shared/value', 'export const value = 1')
  web('features/a/model', 'import type { Id } from "domain"; export type Key = Id')
  web('features/a/ui', 'import type { Key } from "./model"')
  web('features/a/data/index', 'export const adapter = 1')
  web('features/a/index', 'export type { Key } from "./model"')
  web('features/b/index', 'export type { Key } from "@/features/a"')
  return { web, domain, check: () => checkImports(root) }
}

test('A1 public aliases and relative internals pass, deep imports and internal aliases fail', t => {
  const { web, check } = project(t)
  assert.deepEqual(check(), [])
  for (const statement of [
    'import type { Key } from "@/features/a/model"',
    'export * from "../a/model"',
    'type Key = import("../a/model").Key',
    'import(`@/features/a/model`)',
    'import "view"',
    'import "@/features/b"',
  ]) {
    web('features/b/index', statement)
    assert.match(check().join('\n'), /features\/b\/index.ts:1 A1/, statement)
  }
  web('features/b/index', 'import "@/missing"')
  assert.match(check().join('\n'), /Unresolved import/)
})

test('A1 and A2 enforce shared, package, app and model boundaries', t => {
  const { web, domain, check } = project(t)
  for (const target of ['react', 'framework', './ui', './data', 'view', '@/app/main']) {
    web('features/a/model', 'import "' + target + '"')
    assert.match(check().join('\n'), /features\/a\/model.ts:1 A2/, target)
  }
  web('features/a/model', 'export type Key = string')
  web('shared/value', 'export * from "@/features/a"')
  assert.match(check().join('\n'), /shared\/value.ts:1 A1/)
  web('shared/value', 'import "@/app/main"')
  assert.match(check().join('\n'), /shared\/value.ts:1 A2/)
  domain('export * from "@/features/a"')
  assert.match(check().join('\n'), /packages\/domain\/src\/index.ts:1 A1/)
  domain('import "@/shared/value"')
  assert.match(check().join('\n'), /packages\/domain\/src\/index.ts:1 A2/)
})

test('A2 type re-export and literal dynamic import form a directed cycle', t => {
  const { web, check } = project(t)
  web('features/c/index', 'export * from "../b"')
  assert.deepEqual(check(), [])
  web('features/a/ui', 'import("@/features/c")')
  assert.match(check().join('\n'), /A2 cycle: .* -> .* -> .* -> /)
})

test('A2 resolves shared layers and cyclic barrels without rejecting primitive exports', t => {
  const { web, check } = project(t)
  web('shared/ui/Button', 'export type Button = string')
  web('shared/data/index', 'export const fetchValue = () => 1')
  web('shared/index', 'export * from "./bridge"; export { value } from "./value"')
  web('shared/bridge', 'export * from "./index"; export type { Button as Control } from "@/shared/ui/Button"')
  web('features/a/ui', 'export const Page = 1')
  web('features/a/barrel', 'export { Page } from "./ui"')
  web('features/a/local', 'import { Page } from "./barrel"; export { Page as View }; export default Page')
  web('features/a/model', 'import { value } from "@/shared"; export type Key = typeof value')
  assert.deepEqual(check(), [])
  for (const statement of [
    'import type { Button } from "@/shared/ui/Button"',
    'import { fetchValue } from "@/shared/data"',
    'import { Page } from "./barrel"',
    'import { View } from "./local"',
    'import View from "./local"',
    'import type { Control as Widget } from "@/shared"',
    'type Widget = import("@/shared").Control',
    'import("@/shared")',
  ]) {
    web('features/a/model', statement)
    assert.match(check().join('\n'), /features\/a\/model.ts:1 A2/, statement)
  }
})

test('A2 resolves selected symbols through wildcard exports and explicit overrides', t => {
  const { web, check } = project(t)
  web('shared/primitive', 'export type Key = string')
  web('features/a/ui', 'export const Page = 1')
  web('features/a/nested', 'export * from "./ui"')
  const barrel = code => web('features/a/barrel', code)
  const model = code => web('features/a/model', code)
  model('import type { Key } from "./barrel"')
  barrel('export * from "./ui"; export type { Key } from "@/shared/primitive"')
  assert.deepEqual(check(), [])
  barrel('export * from "./nested"; export type * from "@/shared/primitive"')
  assert.deepEqual(check(), [])
  model('import { Page } from "./barrel"')
  assert.match(check().join('\n'), /features\/a\/model.ts:1 A2/)
  web('features/a/ui', 'export type Key = number; export const Page = 1')
  model('import type { Key } from "./barrel"')
  barrel('export type { Key } from "@/shared/primitive"; export * from "./nested"')
  assert.deepEqual(check(), [])
  barrel('export * from "@/shared/primitive"; export * from "./nested"')
  assert.match(check().join('\n'), /TS2308/)
})
