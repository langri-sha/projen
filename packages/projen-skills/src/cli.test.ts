import { spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import * as path from 'node:path'

import { afterEach, beforeEach, expect, test } from '@langri-sha/vitest'

import { syncArgs } from './sync'

const require = createRequire(import.meta.url)

let cwd: string

beforeEach(() => {
  cwd = mkdtempSync(path.join(tmpdir(), 'projen-skills-cli-'))

  mkdirSync(path.join(cwd, 'node_modules/dependency'), { recursive: true })
  writeFileSync(
    path.join(cwd, 'package.json'),
    JSON.stringify({
      name: 'project',
      devDependencies: { dependency: '1.0.0' },
    }),
  )
  writeFileSync(
    path.join(cwd, 'node_modules/dependency/package.json'),
    JSON.stringify({
      name: 'dependency',
      version: '1.0.0',
      skills: [
        {
          source: 'owner/repo',
          ref: 'v1.1.0',
          skills: ['declared-by-dependency'],
        },
      ],
    }),
  )
})

afterEach(() => {
  rmSync(cwd, { recursive: true, force: true })
})

const dryRun = (args: string[]) => {
  const manifest = require.resolve('skills/package.json')
  const { bin } = JSON.parse(readFileSync(manifest, 'utf8'))
  const { stdout, stderr } = spawnSync(
    process.execPath,
    [path.resolve(path.dirname(manifest), bin.skills), ...args, '--dry-run'],
    {
      cwd,
      env: { ...process.env, DISABLE_TELEMETRY: '1', LC_ALL: 'C' },
      encoding: 'utf8',
    },
  )

  return `${stdout}${stderr}`
}

test('the skills CLI plans what a dependency declares without the include', () => {
  expect(dryRun(['experimental_sync', '-a', 'claude-code', '-y'])).toContain(
    'owner/repo',
  )
})

test('the skills CLI plans nothing from a dependency with the include', () => {
  expect(dryRun(syncArgs(['claude-code']))).toContain('Nothing to sync')
})
