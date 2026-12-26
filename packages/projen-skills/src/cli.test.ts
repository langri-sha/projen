import { execFileSync, spawnSync } from 'node:child_process'
import {
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from 'node:fs'
import { createRequire } from 'node:module'
import { tmpdir } from 'node:os'
import * as path from 'node:path'

import { afterEach, beforeEach, expect, test } from '@langri-sha/vitest'

import { LOCK_FILE, syncArgs, syncSkills } from './sync'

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

const createSource = (...refs: string[]) => {
  const source = path.join(cwd, 'source')
  const git = (...args: string[]) =>
    execFileSync(
      'git',
      [
        '-c',
        'user.name=fixture',
        '-c',
        'user.email=fixture@localhost',
        ...args,
      ],
      { cwd: source, env: { ...process.env, GIT_CONFIG_GLOBAL: '/dev/null' } },
    )

  mkdirSync(path.join(source, 'skills/greet'), { recursive: true })
  git('init', '--quiet')

  for (const ref of refs) {
    writeFileSync(
      path.join(source, 'skills/greet/SKILL.md'),
      `---\nname: greet\ndescription: Greets.\n---\n\n${ref}\n`,
    )
    git('add', '--all')
    git('commit', '--quiet', '--message', ref)
    git('tag', ref)
  }

  return `file://${source}`
}

const declareSkills = (manifest: string, source: string, ref: string) => {
  const file = path.join(cwd, manifest)
  const skills = [{ source, ref, skills: ['greet'] }]

  writeFileSync(
    file,
    JSON.stringify({ ...JSON.parse(readFileSync(file, 'utf8')), skills }),
  )

  return skills
}

test('synthesizing again keeps the declared ref when a dependency declares an older one', () => {
  const source = createSource('v1.1.0', 'v1.2.0')
  const entries = declareSkills('package.json', source, 'v1.2.0')
  declareSkills('node_modules/dependency/package.json', source, 'v1.1.0')
  symlinkSync(
    path.dirname(require.resolve('skills/package.json')),
    path.join(cwd, 'node_modules/skills'),
  )

  const synthesize = () => {
    syncSkills({ cwd, agents: ['claude-code'], entries })

    return readFileSync(path.join(cwd, LOCK_FILE), 'utf8')
  }

  expect(synthesize()).toBe(synthesize())
})

test('synthesizing leaves .gitignore alone, on install and with committed skills', () => {
  const source = createSource('v1.2.0')
  const entries = declareSkills('package.json', source, 'v1.2.0')
  const gitignore = path.join(cwd, '.gitignore')
  const declared = '.*\n!/.gitignore\n!/.agents\n!/.claude\n'
  writeFileSync(gitignore, declared)
  symlinkSync(
    path.dirname(require.resolve('skills/package.json')),
    path.join(cwd, 'node_modules/skills'),
  )

  const synthesize = () => {
    syncSkills({ cwd, agents: ['claude-code'], entries })

    return readFileSync(gitignore, 'utf8')
  }

  expect(synthesize()).toBe(declared)
  expect(synthesize()).toBe(declared)
})
