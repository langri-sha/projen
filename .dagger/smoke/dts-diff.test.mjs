import assert from 'node:assert/strict'
import { execFileSync } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { describe, test } from 'vitest'

import { diffDts } from './dts-diff.mjs'

const here = path.dirname(fileURLToPath(import.meta.url))
const workspace = path.resolve(here, '..', '..')

const compare = (oldFiles, newFiles, name = 'fixture-pkg') => {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'dts-diff-test-'))

  try {
    const oldDir = path.join(scratch, 'old', 'node_modules', name)
    const newDir = path.join(scratch, 'new', 'node_modules', name)

    const writePackage = (dir, files) => {
      fs.mkdirSync(path.join(dir, 'dist'), { recursive: true })
      fs.writeFileSync(
        path.join(dir, 'package.json'),
        JSON.stringify({
          name,
          version: '0.1.0',
          type: 'module',
          main: 'dist/index.js',
          types: 'dist/index.d.ts',
        }),
      )

      const entries =
        typeof files === 'string' ? { 'dist/index.d.ts': files } : files

      for (const [rel, content] of Object.entries(entries)) {
        const target = path.join(dir, rel)

        fs.mkdirSync(path.dirname(target), { recursive: true })
        fs.writeFileSync(target, content)
      }
    }

    writePackage(oldDir, oldFiles)
    writePackage(newDir, newFiles)

    return diffDts(oldDir, newDir, {
      workspace,
      types: [],
      lib: ['lib.es5.d.ts'],
    })
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true })
  }
}

describe('diffDts', { timeout: 30_000 }, () => {
  describe('removed exports', () => {
    test('detects a removed type alias', () => {
      const breaks = compare(
        'export type Kept = string;\nexport type Gone = number;\n',
        'export type Kept = string;\n',
      )

      assert.ok(breaks.some((b) => b.includes('export Gone: has been removed')))
    })

    test('detects a removed interface', () => {
      const breaks = compare(
        'export interface Options { readonly a?: string; }\n',
        'export {};\n',
      )

      assert.ok(
        breaks.some((b) => b.includes('export Options: has been removed')),
      )
    })

    test('detects a removed class', () => {
      const breaks = compare('export declare class Widget {}\n', 'export {};\n')

      assert.ok(
        breaks.some((b) => b.includes('export Widget: has been removed')),
      )
    })

    test('detects a removed function', () => {
      const breaks = compare(
        'export declare function run(): void;\n',
        'export {};\n',
      )

      assert.ok(breaks.some((b) => b.includes('export run: has been removed')))
    })

    test('detects a removed enum', () => {
      const breaks = compare(
        'export declare enum Mode { Fast = "fast" }\n',
        'export {};\n',
      )

      assert.ok(breaks.some((b) => b.includes('export Mode: has been removed')))
    })

    test('detects a removed value export', () => {
      const breaks = compare(
        'export declare const version: string;\n',
        'export {};\n',
      )

      assert.ok(
        breaks.some((b) => b.includes('export version: has been removed')),
      )
    })

    test('detects a removed namespace and removed namespace member', () => {
      const removedNs = compare(
        'export declare namespace Utils { export type ID = string; }\n',
        'export {};\n',
      )

      assert.ok(
        removedNs.some((b) => b.includes('export Utils: has been removed')),
      )

      const removedMember = compare(
        'export declare namespace Utils { export type ID = string; export const count: number; }\n',
        'export declare namespace Utils { export type ID = string; }\n',
      )

      assert.ok(removedMember.some((b) => b.startsWith('Utils:')))
    })

    test('detects a removed re-exported type from a submodule at the same package version', () => {
      const breaks = compare(
        {
          'dist/index.d.ts': 'export * from "./schema.js";\n',
          'dist/schema.d.ts':
            'export type A = string;\nexport type B = number;\n',
        },
        {
          'dist/index.d.ts': 'export * from "./schema.js";\n',
          'dist/schema.d.ts': 'export type A = string;\n',
        },
      )

      assert.ok(breaks.some((b) => b.includes('export B: has been removed')))
    })
  })

  describe('removed properties, members, and index signatures', () => {
    test('detects a removed interface property', () => {
      const breaks = compare(
        'export interface Options { readonly a?: string; readonly b?: number; }\n',
        'export interface Options { readonly a?: string; }\n',
      )

      assert.ok(breaks.some((b) => b.includes('Options.b: has been removed')))
    })

    test('detects a removed property on an interface with an index signature', () => {
      const breaks = compare(
        'export interface HostRulesItem { readonly description?: string; readonly dnsCache?: boolean; [k: string]: any; }\n',
        'export interface HostRulesItem { readonly description?: string; [k: string]: any; }\n',
      )

      assert.ok(
        breaks.some((b) =>
          b.includes('HostRulesItem.dnsCache: has been removed'),
        ),
      )
    })

    test('detects a removed nested property inside an array property', () => {
      const breaks = compare(
        'export interface Config { readonly hostRules?: { readonly dnsCache?: boolean; [k: string]: any; }[]; }\n',
        'export interface Config { readonly hostRules?: { [k: string]: any; }[]; }\n',
      )

      assert.ok(breaks.some((b) => b.includes('.dnsCache: has been removed')))
    })

    test('detects a removed index signature as in projen-renovate 0.5.0 to 0.5.1', () => {
      const breaks = compare(
        'export interface PostUpgradeTasks { readonly commands?: string[]; [k: string]: any; }\nexport interface ToolSettings { readonly enabled?: boolean; [k: string]: any; }\n',
        'export interface PostUpgradeTasks { readonly commands?: string[]; }\nexport interface ToolSettings { readonly enabled?: boolean; }\n',
      )

      assert.ok(
        breaks.some((b) =>
          b.includes('PostUpgradeTasks.[string]: has been removed'),
        ),
      )
      assert.ok(
        breaks.some((b) =>
          b.includes('ToolSettings.[string]: has been removed'),
        ),
      )
    })

    test('detects removed public class members and public narrowed to protected', () => {
      const breaks = compare(
        'export declare class Service { readonly name: string; run(): void; }\n',
        'export declare class Service { protected readonly name: string; }\n',
      )

      assert.ok(
        breaks.some(
          (b) =>
            b.startsWith('Service:') && b.includes('name') && b.includes('run'),
        ),
      )
    })
  })

  describe('optional to required and required parameters', () => {
    test('detects an optional interface property becoming required', () => {
      const breaks = compare(
        'export interface Options { readonly flag?: boolean; }\n',
        'export interface Options { readonly flag: boolean; }\n',
      )

      assert.ok(
        breaks.some((b) => b.startsWith('Options:') && b.includes("'flag'")),
      )
    })

    test('detects a new required interface property', () => {
      const breaks = compare(
        'export interface Options { readonly a?: string; }\n',
        'export interface Options { readonly a?: string; readonly b: number; }\n',
      )

      assert.ok(
        breaks.some((b) => b.startsWith('Options:') && b.includes("'b'")),
      )
    })

    test('detects a required parameter added to a function', () => {
      const breaks = compare(
        'export declare function greet(name: string): string;\n',
        'export declare function greet(name: string, title: string): string;\n',
      )

      assert.ok(breaks.some((b) => b.startsWith('greet:')))
    })

    test('detects a required parameter added to a class constructor', () => {
      const breaks = compare(
        'export declare class Component { constructor(name: string, options?: object); }\n',
        'export declare class Component { constructor(name: string, options: object); }\n',
      )

      assert.ok(breaks.some((b) => b.startsWith('Component:')))
    })

    test('detects a removed function parameter', () => {
      const breaks = compare(
        'export declare function greet(name: string, title?: string): string;\n',
        'export declare function greet(name: string): string;\n',
      )

      assert.ok(breaks.some((b) => b.startsWith('greet:')))
    })
  })

  describe('narrowed types and callback variance', () => {
    test('detects boolean turning into an object type', () => {
      const breaks = compare(
        'export interface Renovate { readonly dependencyDashboard?: boolean; }\n',
        'export interface Renovate { readonly dependencyDashboard?: { readonly enabled?: boolean; }; }\n',
      )

      assert.ok(
        breaks.some(
          (b) =>
            b.startsWith('Renovate:') && b.includes('no properties in common'),
        ),
      )
    })

    test('detects string | number narrowing to string', () => {
      const breaks = compare(
        'export type Value = string | number;\n',
        'export type Value = string;\n',
      )

      assert.ok(
        breaks.some((b) => b.startsWith('Value:') && b.includes('number')),
      )
    })

    test('detects boolean | Foo narrowing to Foo', () => {
      const breaks = compare(
        'export interface Foo { readonly enabled?: boolean; }\nexport type Setting = boolean | Foo;\n',
        'export interface Foo { readonly enabled?: boolean; }\nexport type Setting = Foo;\n',
      )

      assert.ok(
        breaks.some(
          (b) =>
            b.startsWith('Setting:') &&
            b.includes('no properties in common') &&
            b.includes('Foo'),
        ),
      )
    })

    test('detects any narrowed to a real type in index signatures, properties, and arrays', () => {
      const indexSig = compare(
        'export interface A { [k: string]: any; }\n',
        'export interface A { [k: string]: string; }\n',
      )

      assert.ok(
        indexSig.some((b) => b.includes('A.[string]: is no longer any')),
      )

      const prop = compare(
        'export interface A { readonly a?: any; }\n',
        'export interface A { readonly a?: string; }\n',
      )

      assert.ok(prop.some((b) => b.includes('A.a: is no longer any')))

      const arr = compare(
        'export type A = any[];\n',
        'export type A = string[];\n',
      )

      assert.ok(arr.some((b) => b.includes('A.[number]: is no longer any')))
    })

    test('detects callback option variance and readonly array tightening', () => {
      const narrowedReturn = compare(
        'export interface Options { readonly f?: () => string | undefined; }\n',
        'export interface Options { readonly f?: () => string; }\n',
      )

      assert.ok(narrowedReturn.some((b) => b.includes("'f'")))

      const widenedParam = compare(
        'export interface Options { readonly f?: (x: string) => void; }\n',
        'export interface Options { readonly f?: (x: string | number) => void; }\n',
      )

      assert.ok(widenedParam.some((b) => b.includes("'f'")))

      const narrowedParamSafe = compare(
        'export interface Options { readonly f?: (x: string | number) => void; }\n',
        'export interface Options { readonly f?: (x: string) => void; }\n',
      )

      assert.deepEqual(narrowedParamSafe, [])

      const mutableArray = compare(
        'export interface Options { readonly items?: readonly string[]; }\n',
        'export interface Options { readonly items?: string[]; }\n',
      )

      assert.ok(mutableArray.some((b) => b.includes("'items'")))
    })

    test('detects a narrowed function parameter and widened return type', () => {
      const narrowedParam = compare(
        'export declare function parse(input: string | number): string;\n',
        'export declare function parse(input: string): string;\n',
      )

      assert.ok(narrowedParam.length > 0)

      const widenedReturn = compare(
        'export declare function load(): string;\n',
        'export declare function load(): string | undefined;\n',
      )

      assert.ok(widenedReturn.length > 0)
    })
  })

  describe('dropped union literals and enum members', () => {
    test('detects dropped string union literals', () => {
      const breaks = compare(
        'export type RuleSelector = "assert" | "blind-except" | "security";\n',
        'export type RuleSelector = "assert" | "new-rule";\n',
      )

      assert.ok(
        breaks.some(
          (b) => b.startsWith('RuleSelector:') && b.includes('not assignable'),
        ),
      )
    })

    test('detects dropped number and boolean union literals', () => {
      const droppedNum = compare(
        'export type Level = 1 | 2 | 3;\n',
        'export type Level = 1 | 2;\n',
      )

      assert.ok(
        droppedNum.some((b) => b.startsWith('Level:') && b.includes('3')),
      )

      const droppedBool = compare(
        'export type Flag = boolean;\n',
        'export type Flag = true;\n',
      )

      assert.ok(
        droppedBool.some((b) => b.startsWith('Flag:') && b.includes('boolean')),
      )
    })

    test('detects dropped and modified enum members', () => {
      const breaks = compare(
        'export declare enum Mode { Fast = "fast", Safe = "safe" }\n',
        'export declare enum Mode { Fast = "quick" }\n',
      )

      assert.ok(breaks.some((b) => b.startsWith('Mode:')))
    })
  })

  describe('unresolved imports and missing entries', () => {
    test('fails loudly on newly unresolved external and any unresolved relative imports', () => {
      assert.throws(
        () =>
          compare(
            'export interface Options { readonly config?: string; }\n',
            'import type { Missing } from "missing-dependency";\nexport interface Options { readonly config?: Missing; }\n',
          ),
        /cannot resolve import "missing-dependency"/,
      )

      assert.throws(
        () =>
          compare(
            {
              'dist/index.d.ts': 'export * from "./schema.js";\n',
              'dist/schema.d.ts':
                'export interface Options { readonly a?: string; }\n',
            },
            {
              'dist/index.d.ts': 'export * from "./schema";\n',
              'dist/schema.d.ts':
                'export interface Options { readonly a?: string; }\n',
            },
          ),
        /cannot resolve import "\.\/schema"/,
      )

      assert.throws(
        () =>
          compare(
            {
              'dist/index.d.ts': 'export * from "./schema";\n',
              'dist/schema.d.ts':
                'export interface Options { readonly a?: string; }\n',
            },
            {
              'dist/index.d.ts': 'export * from "./schema";\n',
              'dist/schema.d.ts':
                'export interface Options { readonly a?: string; }\n',
            },
          ),
        /cannot resolve import "\.\/schema"/,
      )
    })

    test('allows a pre-existing unresolved external import present in both releases', () => {
      const source =
        'import type { Config } from "undeclared-peer";\nexport interface Options { readonly config?: Config; }\n'

      assert.deepEqual(compare(source, source), [])
    })
  })

  describe('additive and widened changes', () => {
    test('allows added exports, optional properties, union literals, widened types, optional parameters, and enum members', () => {
      const breaks = compare(
        `
export type Rule = "a" | "b";
export type Dashboard = boolean;
export type Input = string;
export interface Options {
  readonly enabled?: boolean;
  readonly rules?: Rule[];
  [k: string]: any;
}
export declare enum Mode {
  Fast = "fast",
}
export declare function configure(input: string): string | number;
export declare class Service {
  private secret: string;
  protected synthesize(): string | undefined;
  readonly name: string;
  constructor(options?: Options);
}
export interface Box<T> {
  readonly value: T;
}
export declare function identity<T>(value: T): T;
`,
        `
export type Rule = "a" | "b" | "c";
export type Dashboard = boolean | { readonly title?: string; };
export type Input = string | number;
export interface Options {
  readonly enabled?: boolean | string;
  readonly rules?: Rule[];
  readonly extra?: number;
  [k: string]: any;
}
export interface BrandNew {
  readonly id: string;
}
export declare enum Mode {
  Fast = "fast",
  Thorough = "thorough",
}
export declare function configure(input: string | number, extra?: boolean): string;
export declare class Service {
  private differentSecret: number;
  protected synthesize(): string | undefined;
  readonly name: string;
  readonly added?: boolean;
  constructor(options?: Options, extra?: BrandNew);
  helper(): void;
}
export interface Box<T> {
  readonly value: T;
  readonly tag?: string;
}
export declare function identity<T>(value: T): T;
`,
      )

      assert.deepEqual(breaks, [])
    })

    test('allows unchanged generics including mapped, indexed, conditional, infer, and template literal types', () => {
      const source = `
export type PartialCopy<T> = Partial<T>;
export type Lookup<T, K extends keyof T> = T[K];
export type Unwrap<T> = T extends Array<infer Item> ? Item : T;
export type Prefixed<T extends string> = \`prefix-\${T}\`;
`

      assert.deepEqual(compare(source, source), [])
    })

    test('allows widening a tuple union to an array', () => {
      const breaks = compare(
        'export interface Options { readonly fallbackModel?: [] | [string] | [string, string]; }\n',
        'export interface Options { readonly fallbackModel?: string[]; }\n',
      )

      assert.deepEqual(breaks, [])
    })

    test('allows unchanged mapped record of local classes with protected members', () => {
      const source = `
export declare class Item {
  protected validate(): void;
  readonly id: string;
}
export declare class Container {
  readonly items: Readonly<Record<string, Item>>;
}
`

      assert.deepEqual(compare(source, source), [])
    })

    test('allows unchanged recursive interface with methods referencing a local private-member class', () => {
      const source = `
export declare class Node {
  private readonly secret: string;
}
export interface IConstruct {
  readonly node: Node;
  with(...mixins: string[]): IConstruct;
}
export declare class Construct implements IConstruct {
  readonly node: Node;
  with(...mixins: string[]): IConstruct;
}
`

      assert.deepEqual(compare(source, source), [])
    })
  })

  describe('change file coverage through api-diff', () => {
    test(
      'fails without a breaking change file and passes when covered by a minor change file',
      { timeout: 60_000 },
      () => {
        const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'api-diff-dts-'))

        try {
          const pkgName = 'smoke-fixture-dts'
          const releaseStage = path.join(scratch, 'release-stage', 'package')
          const releaseTarball = path.join(scratch, `${pkgName}-0.1.0.tgz`)
          const fakeBin = path.join(scratch, 'bin')
          const fixtureDir = path.join(scratch, 'workspace')
          const pkgDir = path.join(fixtureDir, 'packages', pkgName)

          const assembly = {
            schema: 'jsii/0.10.0',
            name: pkgName,
            version: '0.1.0',
            description: 'Fixture',
            homepage: 'https://example.com',
            repository: { type: 'git', url: 'https://example.com/repo.git' },
            author: { name: 'Author', roles: ['author'] },
            license: 'MIT',
            fingerprint: 'fixture',
            jsiiVersion: '5.0.0',
            targets: {},
            types: {},
          }

          const manifest = {
            name: pkgName,
            version: '0.1.0',
            type: 'module',
            main: 'dist/index.js',
            types: 'dist/index.d.ts',
            jsii: {},
          }

          fs.mkdirSync(path.join(releaseStage, 'dist'), { recursive: true })
          fs.writeFileSync(
            path.join(releaseStage, 'package.json'),
            JSON.stringify(manifest),
          )
          fs.writeFileSync(
            path.join(releaseStage, '.jsii'),
            JSON.stringify(assembly),
          )
          fs.writeFileSync(path.join(releaseStage, 'dist', 'index.js'), '')
          fs.writeFileSync(
            path.join(releaseStage, 'dist', 'index.d.ts'),
            'export interface Options { readonly filename?: string; }\n',
          )
          execFileSync('tar', [
            '-czf',
            releaseTarball,
            '-C',
            path.join(scratch, 'release-stage'),
            'package',
          ])

          fs.mkdirSync(fakeBin, { recursive: true })
          const fakeNpm = path.join(fakeBin, 'npm')
          fs.writeFileSync(
            fakeNpm,
            `#!/bin/sh
if [ "$1" = "pack" ]; then
  dest=""
  while [ "$#" -gt 0 ]; do
    if [ "$1" = "--pack-destination" ]; then
      dest="$2"
      shift 2
      continue
    fi
    shift
  done
  cp "${releaseTarball}" "$dest/"
  exit 0
fi
exit 1
`,
          )
          fs.chmodSync(fakeNpm, 0o755)

          fs.mkdirSync(path.join(pkgDir, 'dist'), { recursive: true })
          fs.mkdirSync(path.join(fixtureDir, 'scripts'), { recursive: true })
          fs.mkdirSync(path.join(fixtureDir, 'change'), { recursive: true })
          const { packageManager } = JSON.parse(
            fs.readFileSync(path.join(workspace, 'package.json'), 'utf8'),
          )
          fs.writeFileSync(
            path.join(fixtureDir, 'package.json'),
            JSON.stringify({
              name: 'fixture',
              private: true,
              ...(packageManager ? { packageManager } : {}),
            }),
          )
          fs.writeFileSync(
            path.join(fixtureDir, 'pnpm-workspace.yaml'),
            'packages:\n  - packages/*\n',
          )
          fs.writeFileSync(
            path.join(pkgDir, 'package.json'),
            JSON.stringify(manifest),
          )
          fs.writeFileSync(path.join(pkgDir, '.jsii'), JSON.stringify(assembly))
          fs.writeFileSync(path.join(pkgDir, 'dist', 'index.js'), '')
          fs.writeFileSync(
            path.join(pkgDir, 'dist', 'index.d.ts'),
            'export interface Options { readonly filename: string; }\n',
          )
          fs.copyFileSync(
            path.join(workspace, 'scripts', 'inline-manifest.mjs'),
            path.join(fixtureDir, 'scripts', 'inline-manifest.mjs'),
          )
          fs.symlinkSync(
            path.join(workspace, 'node_modules'),
            path.join(fixtureDir, 'node_modules'),
          )

          const env = {
            ...process.env,
            PATH: `${fakeBin}:${process.env.PATH}`,
            API_DIFF_RETRY_DELAY: '0',
            JSII_SILENCE_WARNING_UNTESTED_NODE_VERSION: '1',
          }

          assert.throws(
            () =>
              execFileSync('node', [path.join(here, 'api-diff.mjs')], {
                cwd: fixtureDir,
                env,
                stdio: 'pipe',
              }),
            (error) => {
              const output = `${error.stdout ?? ''}${error.stderr ?? ''}`
              assert.match(output, /Options:.*'filename'/)
              assert.match(output, /Add a minor change file: pnpm change/)
              return true
            },
          )

          fs.writeFileSync(
            path.join(fixtureDir, 'change', `${pkgName}-minor.json`),
            JSON.stringify({
              type: 'minor',
              comment: 'Require filename',
              packageName: pkgName,
            }),
          )

          execFileSync('node', [path.join(here, 'api-diff.mjs')], {
            cwd: fixtureDir,
            env,
            stdio: 'pipe',
          })
        } finally {
          fs.rmSync(scratch, { recursive: true, force: true })
        }
      },
    )
  })
})
