import assert from 'node:assert/strict'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import test from 'node:test'
import { ESLint } from 'eslint'
import ts from 'typescript'

function fixture(t) {
  const dir = mkdtempSync(resolve('apps/web/quality-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(resolve(dir, 'tsconfig.json'), JSON.stringify({
    extends: '../tsconfig.json', include: ['*.ts', '*.tsx'],
  }))
  return dir
}

test('TS1 strict indexed access, optional fields, implicit any and union states', t => {
  const dir = fixture(t)
  writeFileSync(resolve(dir, 'states.test.ts'), [
    'type State = { kind: "empty" } | { kind: "ready", text: string }',
    'const ready: State = { kind: "ready", text: "fixture" }',
    'const empty: State = { kind: "empty" }',
    'const invalid: State = { kind: "ready" }',
    'const first: string = ["a"][0]',
    'const fallback: string = ["a"][0] ?? ""',
    'const optional: { x?: string } = {}',
    'const invalidOptional: { x?: string } = { x: undefined }',
    'function implicit(value) { return value }',
    'const invalidNull: string = null',
    'export {}',
  ].join('\n'))
  const config = ts.getParsedCommandLineOfConfigFile(resolve(dir, 'tsconfig.json'), {}, {
    ...ts.sys, onUnRecoverableConfigFileDiagnostic: d => assert.fail(String(d.messageText)),
  })
  for (const option of ['strict', 'noUncheckedIndexedAccess', 'exactOptionalPropertyTypes', 'noEmit']) {
    assert.equal(config.options[option], true, option)
  }
  const program = ts.createProgram(config.fileNames, config.options)
  const diagnostics = ts.getPreEmitDiagnostics(program)
  assert.deepEqual(diagnostics.map(d => [d.file?.getLineAndCharacterOfPosition(d.start).line + 1, d.code]),
    [[4, 2322], [5, 2322], [8, 2375], [9, 7006], [10, 2322]])
})

const valid = `
import { useEffect, useState } from "react"
type State = "ready" | "empty"
function caption(state: State): string {
  switch (state) {
    case "ready": return "Ready"
    case "empty": return "Empty"
  }
}
function parse(): string {
  const value: unknown = JSON.parse('"item"')
  return typeof value === "string" ? value.trim() : ""
}
function List({ items }: { items: string[] }) {
  const [text] = useState(parse)
  useEffect(() => { document.title = text }, [text])
  const save = () => { Promise.resolve(text).catch(console.error) }
  return <section>
    <button onClick={save}>Save</button>
    <img alt="Graph" src="fixture" />
    {items.map(id => <span key={id}>{caption("ready")}</span>)}
  </section>
}`

const negative = [
  ['@typescript-eslint/no-explicit-any', 'let input: any'],
  ['@typescript-eslint/no-unsafe-assignment', 'const value = JSON.parse("null")'],
  ['@typescript-eslint/no-unsafe-member-access', 'JSON.parse("null").field'],
  ['@typescript-eslint/no-unsafe-call', 'JSON.parse("null")()'],
  ['@typescript-eslint/no-unsafe-argument', 'parseInt(JSON.parse("null"))'],
  ['@typescript-eslint/no-unsafe-return', 'function read(): string { return JSON.parse("null") }'],
  ['@typescript-eslint/switch-exhaustiveness-check', 'function read(x: "a" | "b"){switch(x){case "a": break; default: break}}'],
  ['@typescript-eslint/no-floating-promises', 'void Promise.resolve()'],
  ['@typescript-eslint/no-misused-promises', 'const onClick: () => void = async () => {}'],
  ['@typescript-eslint/ban-ts-comment', '// @ts-ignore\nconst x: string = 0'],
  ['@typescript-eslint/ban-ts-comment', '// @ts-nocheck\nconst x: string = 0'],
  ['@typescript-eslint/ban-ts-comment', '// @ts-expect-error\nconst x: string = 0'],
  ['react-hooks/rules-of-hooks', 'function View(){if(Math.random()) useState(1)}'],
  ['react-hooks/exhaustive-deps', 'function View(x: string){useEffect(() => {document.title = x}, [])}'],
  ['react/jsx-key', '[1].map(id => <span>{id}</span>)'],
  ['react/no-array-index-key', '[1].map((id, i) => <span key={i}>{id}</span>)'],
  ['jsx-a11y/alt-text', '<img src="fixture" />'],
  ['jsx-a11y/control-has-associated-label', '<button />'],
  ['jsx-a11y/click-events-have-key-events', '<div onClick={() => {}} />'],
  ['jsx-a11y/no-static-element-interactions', '<div onClick={() => {}} />'],
]

test('TS2–TS5 and R1–R3 apply to source and colocated tests', async t => {
  const dir = fixture(t)
  const eslint = new ESLint()
  for (const file of ['example.ts', 'example.test.ts', 'view.tsx', 'view.test.tsx']) {
    writeFileSync(resolve(dir, file), 'export {}')
  }
  for (const file of ['example.ts', 'example.test.ts', 'view.tsx', 'view.test.tsx']) {
    const lint = async source => (await eslint.lintText(source, { filePath: resolve(dir, file) }))[0].messages
    const jsx = file.endsWith('tsx')
    assert.deepEqual(await lint(jsx ? valid : valid.slice(0, valid.indexOf('function List'))), [])
    for (const [rule, source] of negative) {
      if (!jsx && source.includes('<')) continue
      const messages = await lint(source)
      assert.ok(messages.some(m => m.ruleId === rule && m.severity === 2), JSON.stringify({ file, rule, messages }))
    }
    const messages = await lint('/* eslint-disable */\nlet input: any')
    assert.ok(messages.some(m => m.ruleId === '@typescript-eslint/no-explicit-any'))
    assert.ok(messages.some(m => m.message.includes('noInlineConfig')))
  }
})
