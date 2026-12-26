import fs from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'

// The lib and Node typings are the same for every package.
const shared = new Map()

export const diffDts = (
  oldDir,
  newDir,
  { workspace = process.cwd(), types = ['node'], lib } = {},
) => {
  const anchor = path.join(workspace, 'package.json')
  const ts = createRequire(fs.existsSync(anchor) ? anchor : import.meta.url)(
    'typescript',
  )
  const [oldRoot, newRoot] = [oldDir, newDir].map((dir) => fs.realpathSync(dir))
  const probe = path.join(newRoot, 'api-probe.mts')
  const typeRoot = path.join(workspace, 'node_modules', '@types')
  const options = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.NodeNext,
    strict: true,
    skipLibCheck: true,
    noEmit: true,
    noErrorTruncation: true,
    types,
    ...(types.length && fs.existsSync(typeRoot)
      ? { typeRoots: [typeRoot] }
      : {}),
    ...(lib ? { lib } : {}),
  }
  const host = ts.createCompilerHost(options)
  const { readFile, fileExists, getSourceFile } = host
  const local = (file) =>
    [oldRoot, newRoot].some((root) => file.startsWith(root + path.sep))
  const entry = (root) => {
    const raw = readFile(path.join(root, 'package.json'))
    const rel = raw ? JSON.parse(raw).types : undefined
    return {
      rel,
      full: typeof rel === 'string' ? path.resolve(root, rel) : null,
    }
  }

  const [oldEntry, newEntry] = [entry(oldRoot), entry(newRoot)]
  if (!oldEntry.full || !fileExists(oldEntry.full)) {
    throw new Error(
      `released types entry ${oldEntry.rel ?? '(missing)'} not found`,
    )
  }
  if (!newEntry.full || !fileExists(newEntry.full)) {
    return [`types entry ${oldEntry.rel}: has been removed`]
  }

  // Both copies share a name and version, which TypeScript would deduplicate.
  host.readFile = (file) => {
    if (file !== path.join(oldRoot, 'package.json')) return readFile(file)
    const manifest = JSON.parse(readFile(file))
    return JSON.stringify({
      ...manifest,
      version: `${manifest.version ?? '0.0.0'}-old`,
    })
  }

  const unresolvedOld = new Set()
  const unresolvedNew = new Set()
  const resolutionCache = ts.createModuleResolutionCache(
    workspace,
    host.getCanonicalFileName,
    options,
  )
  host.resolveModuleNameLiterals = (literals, containingFile, ref, opts, sf) =>
    literals.map((literal) => {
      const result = ts.resolveModuleName(
        literal.text,
        containingFile,
        opts,
        host,
        resolutionCache,
        ref,
        sf.impliedNodeFormat,
      )
      if (
        !result.resolvedModule &&
        containingFile !== probe &&
        local(containingFile)
      ) {
        const isNew = containingFile.startsWith(newRoot + path.sep)
        const rel = path.relative(isNew ? newRoot : oldRoot, containingFile)
        const entry = `${rel}: cannot resolve import ${JSON.stringify(literal.text)}`
        ;(isNew ? unresolvedNew : unresolvedOld).add(entry)
      }
      return result
    })

  // Private members make two copies of a class incompatible.
  const sources = new Map()
  const publicOnly = (file, languageVersion) => {
    if (sources.has(file)) return sources.get(file)
    const source = getSourceFile(file, languageVersion)
    if (!source) return source
    let text = source.text
    const hide = (node) => {
      if (
        ts.isClassElement(node) &&
        ((ts.getCombinedModifierFlags(node) &
          ts.ModifierFlags.NonPublicAccessibilityModifier) !==
          0 ||
          (node.name && ts.isPrivateIdentifier(node.name)))
      ) {
        const start = node.getStart(source)
        text =
          text.slice(0, start) +
          ' '.repeat(node.end - start) +
          text.slice(node.end)
      }
      ts.forEachChild(node, hide)
    }
    hide(source)
    sources.set(file, ts.createSourceFile(file, text, languageVersion, true))
    return sources.get(file)
  }

  const sharedSource = (file, languageVersion) => {
    if (!shared.has(file))
      shared.set(file, getSourceFile(file, languageVersion))
    return shared.get(file)
  }

  const program = (roots, content, previous) => {
    host.fileExists = (file) => file === probe || fileExists(file)
    host.getSourceFile = (file, languageVersion) =>
      file === probe
        ? ts.createSourceFile(file, content, languageVersion, true)
        : local(file)
          ? publicOnly(file, languageVersion)
          : sharedSource(file, languageVersion)
    return ts.createProgram(roots, options, host, previous)
  }

  const exportsOf = (checker, source) => {
    const symbol = source && checker.getSymbolAtLocation(source)
    if (!symbol) return null
    return new Map(
      checker
        .getExportsOfModule(symbol)
        .map((s) => [
          s.name,
          s.flags & ts.SymbolFlags.Alias ? checker.getAliasedSymbol(s) : s,
        ]),
    )
  }

  const before = program([oldEntry.full, newEntry.full])
  const unresolved = [...unresolvedNew].filter(
    (entry) =>
      /: cannot resolve import "\.\.?\//.test(entry) ||
      !unresolvedOld.has(entry),
  )
  if (unresolved.length) throw new Error(unresolved.join('; '))

  const checker = before.getTypeChecker()
  const olds = exportsOf(checker, before.getSourceFile(oldEntry.full))
  if (!olds)
    throw new Error(
      `released types entry ${oldEntry.rel} has no module exports`,
    )
  const news =
    exportsOf(checker, before.getSourceFile(newEntry.full)) ?? new Map()
  const breaks = new Set()

  // Assignability accepts a property that an index signature still covers, and
  // anything in place of `any`, so compare member names as well.
  const seen = new Set()
  const partsOf = (types) => [
    ...new Set(
      types
        .map((type) => checker.getNonNullableType(type))
        .flatMap((type) => (type.isUnion() ? type.types : type)),
    ),
  ]
  const isAny = (types) =>
    types.some(({ flags }) => flags & (ts.TypeFlags.Any | ts.TypeFlags.Unknown))
  const membersOf = (types, owned) => {
    const members = new Map()
    const add = (name, type) =>
      members.set(name, [...(members.get(name) ?? []), type])

    for (const type of types) {
      for (const info of checker.getIndexInfosOfType(type)) {
        add(`[${checker.typeToString(info.keyType)}]`, info.type)
      }
      for (const property of checker.getPropertiesOfType(type)) {
        const files = (property.declarations ?? []).map(
          (declaration) => declaration.getSourceFile().fileName,
        )
        if (!owned || files.some(local)) {
          add(property.name, checker.getTypeOfSymbol(property))
        }
      }
    }
    return members
  }
  const compareMembers = (label, oldTypes, newTypes) => {
    const [before, after] = [partsOf(oldTypes), partsOf(newTypes)]
    const key = [before, after]
      .map((types) => types.map(({ id }) => id).sort())
      .join(':')
    if (seen.has(key) || isAny(after)) return
    seen.add(key)

    if (isAny(before)) {
      breaks.add(`${label}: is no longer any`)
      return
    }

    const next = membersOf(after)
    for (const [name, types] of next.size ? membersOf(before, true) : []) {
      if (next.has(name)) {
        compareMembers(`${label}.${name}`, types, next.get(name))
      } else {
        breaks.add(`${label}.${name}: has been removed`)
      }
    }
  }

  const lines = [
    ['Old', oldEntry.full],
    ['New', newEntry.full],
  ].map(
    ([name, file]) =>
      `import type * as ${name} from ${JSON.stringify(file.replace(/\.d\.ts$/, '.js'))}`,
  )
  const names = ['entry', 'entry']
  const assign = (name, from, to) => {
    lines.push(`{ const _: ${to} = null! as ${from} }`)
    names.push(name)
  }

  for (const [name, symbol] of olds) {
    const { Type, Value, Class, Enum } = ts.SymbolFlags
    const next = news.get(name)
    if (!next) {
      breaks.add(`export ${name}: has been removed`)
      continue
    }

    const { length } =
      (symbol.declarations ?? []).find((d) => d.typeParameters)
        ?.typeParameters ?? []
    const args = length ? `<${Array(length).fill('any').join(', ')}>` : ''

    // Users write options and read values, so the two are assigned opposite ways.
    if (symbol.flags & Type) {
      const [from, to] = symbol.flags & Class ? ['New', 'Old'] : ['Old', 'New']
      assign(name, `${from}.${name}${args}`, `${to}.${name}${args}`)
      if (!(symbol.flags & (Class | Enum))) {
        compareMembers(
          name,
          [checker.getDeclaredTypeOfSymbol(symbol)],
          [checker.getDeclaredTypeOfSymbol(next)],
        )
      }
    }

    if (symbol.flags & Value && !(symbol.flags & Enum)) {
      assign(name, `typeof New.${name}`, `typeof Old.${name}`)

      // TypeScript accepts fewer or narrower parameters, yet they break callers.
      const callable = (type) => type?.getCallSignatures().length === 1
      const compareParameters = (label, helper, member) =>
        assign(
          label,
          ...['Old', 'New'].map((side) => `${helper}<${member(side)}>`),
        )

      if (symbol.flags & Class) {
        const [before, after] = [symbol, next].map((s) =>
          checker.getDeclaredTypeOfSymbol(s),
        )
        compareParameters(
          name,
          'ConstructorParameters',
          (side) => `typeof ${side}.${name}`,
        )
        for (const method of checker.getPropertiesOfType(before)) {
          const other = checker.getPropertyOfType(after, method.name)
          if (
            method.flags & ts.SymbolFlags.Method &&
            local(method.declarations[0].getSourceFile().fileName) &&
            other &&
            [method, other].every((m) => callable(checker.getTypeOfSymbol(m)))
          ) {
            compareParameters(
              `${name}.${method.name}`,
              'Parameters',
              (side) => `${side}.${name}${args}['${method.name}']`,
            )
          }
        }
      } else if (
        [symbol, next].every((s) => callable(checker.getTypeOfSymbol(s)))
      ) {
        compareParameters(
          name,
          'Parameters',
          (side) => `typeof ${side}.${name}`,
        )
      }
    }
  }

  const checked = program([probe], lines.join('\n'), before)
  const source = checked.getSourceFile(probe)
  for (const { start, messageText } of checked.getSemanticDiagnostics(source)) {
    const chain = ts
      .flattenDiagnosticMessageText(messageText, '\n')
      .replace(/import\(.*?\)\./g, '')
      .split('\n')
      .map((line) => line.trim())
    const property = chain.findLast((line) => /propert/.test(line))
    const name = names[source.getLineAndCharacterOfPosition(start).line]
    breaks.add(
      `${name}: ${[...new Set([property, chain.at(-1)])].filter(Boolean).join(' ')}`,
    )
  }

  return [...breaks]
}
