import { existsSync, readdirSync, realpathSync } from 'node:fs'
import { dirname, relative, resolve, sep } from 'node:path'
import ts from 'typescript'

function* references(node) {
  if (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) {
    if (node.moduleSpecifier) yield node.moduleSpecifier
  } else if (ts.isExternalModuleReference(node)) {
    yield node.expression
  } else if (ts.isImportTypeNode(node) && ts.isLiteralTypeNode(node.argument)) {
    yield node.argument.literal
  } else if (ts.isCallExpression(node) && (node.expression.kind === ts.SyntaxKind.ImportKeyword ||
    (ts.isIdentifier(node.expression) && node.expression.text === 'require'))) {
    if (node.arguments[0]) yield node.arguments[0]
  }
  const children = []
  ts.forEachChild(node, child => { children.push(child) })
  for (const child of children) yield* references(child)
}

function describe(root, file) {
  const path = relative(root, realpathSync.native(file)).split(sep).join('/')
  const [group, name, src, layer, featureName, section, ...rest] = path.split('/')
  const workspace = group === 'apps' || group === 'packages' ? group + '/' + name : undefined
  const feature = workspace && src === 'src' && layer === 'features' && featureName
    ? workspace + '/' + featureName : undefined
  return {
    path, workspace, group,
    layer: src === 'src' ? layer?.split('.')[0] : undefined,
    feature, section: section?.split('.')[0],
    sharedLayer: layer === 'shared' ? featureName?.split('.')[0] : undefined,
    publicRoot: feature && !rest.length && /^index\.tsx?$/.test(section),
  }
}

function addEdge(graph, source, target) {
  if (!source || !target || source === target) return
  if (!graph.has(source)) graph.set(source, new Set())
  graph.get(source).add(target)
}

function cycles(graph) {
  const checked = new Set()
  const active = new Set()
  const errors = []
  function visit(unit) {
    if (active.has(unit)) {
      const chain = [...active]
      errors.push('A2 cycle: ' + [...chain.slice(chain.indexOf(unit)), unit].join(' -> '))
    }
    if (checked.has(unit)) return
    checked.add(unit)
    active.add(unit)
    for (const next of graph.get(unit) ?? []) visit(next)
    active.delete(unit)
  }
  for (const unit of graph.keys()) visit(unit)
  return errors
}

function* projects(root) {
  for (const group of ['apps', 'packages']) {
    const parent = resolve(root, group)
    if (!existsSync(parent)) continue
    for (const entry of readdirSync(parent, { withFileTypes: true })) {
      if (!entry.isDirectory()) continue
      const config = resolve(parent, entry.name, 'tsconfig.json')
      const { config: json, error } = ts.readConfigFile(config, ts.sys.readFile)
      if (error) throw new Error(String(error.messageText))
      const parsed = ts.parseJsonConfigFileContent(json, ts.sys, dirname(config), {}, config)
      if (parsed.errors.length) throw new Error(String(parsed.errors[0].messageText))
      yield parsed
    }
  }
}

function selectedNames(ref) {
  const node = ref.parent
  if (ts.isImportDeclaration(node)) {
    const clause = node.importClause
    const bindings = clause?.namedBindings
    if (!clause || (bindings && ts.isNamespaceImport(bindings))) return undefined
    const names = bindings?.elements.map(e => (e.propertyName ?? e.name).text) ?? []
    if (clause.name) names.push('default')
    return names
  }
  if (ts.isExportDeclaration(node) && node.exportClause && ts.isNamedExports(node.exportClause)) {
    return node.exportClause.elements.map(e => (e.propertyName ?? e.name).text)
  }
  if (ts.isLiteralTypeNode(node) && ts.isImportTypeNode(node.parent) && node.parent.qualifier) {
    let name = node.parent.qualifier
    while (ts.isQualifiedName(name)) name = name.left
    return [name.text]
  }
}

function forbiddenTarget(to, spec = '', module = {}) {
  const react = /^(?:@types\/)?react(?:-dom)?(?:\/|$)/
  return react.test(spec) || react.test(module.packageId?.name ?? '') ||
    /(?:^|\/)node_modules\/(?:@types\/)?react(?:-dom)?\//.test(to.path) ||
    ['ui', 'data'].includes(to.feature ? to.section : to.sharedLayer ?? to.layer)
}

function restrictedOrigin(root, checker, symbol, names, seen = new Set()) {
  if (!symbol || seen.has(symbol)) return
  seen.add(symbol)
  if (symbol.flags & ts.SymbolFlags.Alias) {
    return restrictedOrigin(root, checker, checker.getAliasedSymbol(symbol), undefined, seen)
  }
  for (const declaration of symbol.declarations ?? []) {
    const origin = describe(root, declaration.getSourceFile().fileName)
    if (forbiddenTarget(origin)) return origin.path
  }
  if (!(symbol.flags & ts.SymbolFlags.Module)) return
  for (const member of checker.getExportsOfModule(symbol)) {
    if (names?.length && !names.includes(member.name)) continue
    const origin = restrictedOrigin(root, checker, member, undefined, seen)
    if (origin) return origin
  }
}

export function checkImports(root) {
  const errors = []
  const features = new Map()
  const workspaces = new Map()
  for (const { fileNames, options } of projects(root)) {
    const program = ts.createProgram(fileNames, options)
    const checker = program.getTypeChecker()
    const cache = ts.createModuleResolutionCache(root, ts.sys.useCaseSensitiveFileNames ? x => x : x => x.toLowerCase(), options)
    for (const file of fileNames) {
      const from = describe(root, file)
      const source = program.getSourceFile(file)
      if (source.statements.some(node => ts.isExportDeclaration(node) && !node.exportClause)) {
        for (const diagnostic of program.getSemanticDiagnostics(source)) {
          if (diagnostic.code !== 2308) continue
          const line = source.getLineAndCharacterOfPosition(diagnostic.start).line + 1
          errors.push(from.path + ':' + line + ' TS2308 ' + ts.flattenDiagnosticMessageText(diagnostic.messageText, ' '))
        }
      }
      for (const ref of references(source)) {
        if (!ts.isStringLiteralLike(ref)) continue
        const spec = ref.text
        const line = source.getLineAndCharacterOfPosition(ref.getStart(source)).line + 1
        const report = message => errors.push(from.path + ':' + line + ' ' + message + ' (' + spec + ')')
        const { resolvedModule } = ts.resolveModuleName(spec, file, options, ts.sys, cache)
        if (!resolvedModule) {
          report('Unresolved import')
          continue
        }
        const to = describe(root, resolvedModule.resolvedFileName)
        addEdge(features, from.feature, to.feature)
        addEdge(workspaces, from.workspace, to.workspace)
        if (from.group === 'packages' && to.group === 'apps') report('A2 packages cannot import apps')
        if ((from.layer === 'shared' || from.group === 'packages') && to.feature) report('A1 shared cannot import features')
        if (from.feature && from.feature === to.feature && !/^\.\.?[\\/]/.test(spec)) {
          report('A1 use relative imports inside a feature')
        }
        if (to.feature && from.feature !== to.feature && !to.publicRoot) report('A1 use the public feature root')
        if (to.layer === 'app' && from.layer !== 'app') report('A2 lower layers cannot import app')
        if (from.feature && from.section === 'model') {
          const origin = forbiddenTarget(to, spec, resolvedModule)
            ? to.path
            : restrictedOrigin(root, checker, checker.getSymbolAtLocation(ref), selectedNames(ref))
          if (origin) report('A2 model cannot import React, UI or data from ' + origin)
        }
      }
    }
  }
  return [...errors, ...cycles(features), ...cycles(workspaces)]
}

if (import.meta.main) {
  const errors = checkImports(process.cwd())
  for (const error of errors) console.error(error)
  if (errors.length) process.exitCode = 1
}
