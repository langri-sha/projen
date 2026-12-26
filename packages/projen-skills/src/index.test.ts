import { afterEach, describe, expect, test } from '@langri-sha/vitest'
import { Project, javascript } from 'projen'
import { synthSnapshot } from 'projen/lib/util/synth'
import { vi } from 'vitest'

import { syncSkills } from './sync'

import { Skills, type SkillsOptions } from './index'

vi.mock('./sync', async (importOriginal) => ({
  ...(await importOriginal<typeof import('./sync')>()),
  syncSkills: vi.fn(),
}))

const SHA = '0b8fb22aaa7f82447d4befe1b6a95d30a5b279b8'

const synth = (options: SkillsOptions) => {
  const project = new Project({ name: 'test-project' })

  new javascript.NodePackage(project, { packageName: 'test-project' })
  new Skills(project, options)

  return synthSnapshot(project)
}

describe('package.json', () => {
  test('declares the skills field', () => {
    const snapshot = synth({
      skills: [
        { source: 'vercel-labs/skills', ref: SHA, skills: ['find-skills'] },
        { source: 'npm:@scope/pkg', skills: ['one'] },
      ],
    })

    expect(snapshot['package.json'].skills).toEqual([
      { source: 'vercel-labs/skills', ref: SHA, skills: ['find-skills'] },
      { source: 'npm:@scope/pkg', skills: ['one'] },
    ])
  })

  test('declares a release tag as the ref', () => {
    const skills = [
      { source: 'vercel-labs/skills', ref: 'v1.0.0', skills: ['find-skills'] },
    ]

    expect(synth({ skills })['package.json'].skills).toEqual(skills)
  })

  test('is the only file the component adds', () => {
    const base = synthSnapshot(
      (() => {
        const project = new Project({ name: 'test-project' })

        new javascript.NodePackage(project, { packageName: 'test-project' })

        return project
      })(),
    )
    const snapshot = synth({
      skills: [{ source: 'owner/repo', ref: SHA, skills: ['a'] }],
    })

    expect(Object.keys(snapshot).sort()).toEqual(Object.keys(base).sort())
  })
})

test('needs a package.json', () => {
  const project = new Project({ name: 'test-project' })

  expect(
    () =>
      new Skills(project, {
        skills: [{ source: 'owner/repo', ref: SHA, skills: ['a'] }],
      }),
  ).toThrow(/package.json/)
})

test('rejects a skill without a pinned ref', () => {
  expect(() =>
    synth({ skills: [{ source: 'owner/repo', skills: ['a'] }] }),
  ).toThrow(/40-character commit SHA/)
})

test('rejects a skill pinned to a branch', () => {
  expect(() =>
    synth({ skills: [{ source: 'owner/repo', ref: 'main', skills: ['a'] }] }),
  ).toThrow(/not "main"/)
})

describe('.gitignore', () => {
  const skills = [
    { source: 'owner/repo', ref: SHA, skills: ['a', 'b'] },
    { source: 'npm:pkg', skills: ['c'] },
  ]

  test('ignores the declared skills for Claude Code by default', () => {
    expect(synth({ skills })['.gitignore']).toMatch(
      [
        '/.agents/skills/a/',
        '/.agents/skills/b/',
        '/.agents/skills/c/',
        '/.claude/skills/a',
        '/.claude/skills/b',
        '/.claude/skills/c',
      ].join('\n'),
    )
  })

  test('ignores nothing but the declared skills', () => {
    const lines = synth({ skills })['.gitignore'].split('\n')

    expect(lines).not.toContain('/.agents/skills/')
    expect(lines).not.toContain('/.claude/skills/')
    expect(lines).not.toContain('skills-lock.json')
  })

  test('leaves the shared folder alone for agents that read it', () => {
    const content = synth({ skills, agents: ['cursor', 'windsurf'] })[
      '.gitignore'
    ]

    expect(content).toContain('/.windsurf/skills/a\n')
    expect(content).not.toContain('/.claude/skills/')
    expect(content.match(/\/\.agents\/skills\/a\//g)).toHaveLength(1)
  })
})

describe('.gitignore without ignoring', () => {
  const skills = [{ source: 'owner/repo', ref: SHA, skills: ['a', 'b'] }]

  test('ignores none of the declared skills', () => {
    const lines: string[] = synth({ skills, ignore: false })[
      '.gitignore'
    ].split('\n')

    expect(lines.filter((line) => /skills/.test(line))).toEqual([])
  })

  test('re-includes the shared folder', () => {
    expect(
      synth({ skills, ignore: false })['.gitignore'].split('\n'),
    ).toContain('!/.agents')
  })

  test('does not re-include the shared folder when ignoring', () => {
    expect(synth({ skills })['.gitignore'].split('\n')).not.toContain(
      '!/.agents',
    )
  })

  test('still declares the skills and syncs them', () => {
    const snapshot = synth({ skills, ignore: false })

    expect(snapshot['package.json'].skills).toEqual(skills)
    expect(snapshot['.projen/tasks.json'].tasks.skills).toBeDefined()
  })
})

describe('sync', () => {
  const skills = [{ source: 'owner/repo', ref: SHA, skills: ['a'] }]

  const component = (options: Partial<SkillsOptions> = {}) => {
    const project = new Project({ name: 'test-project' })

    new javascript.NodePackage(project, { packageName: 'test-project' })

    return new Skills(project, { skills, ...options })
  }

  afterEach(() => {
    vi.clearAllMocks()
  })

  test('does not run while synthesizing under PROJEN_DISABLE_POST', () => {
    synth({ skills })

    expect(syncSkills).not.toHaveBeenCalled()
  })

  test('runs after synthesis', () => {
    const skillsComponent = component({ agents: ['claude-code', 'cursor'] })

    skillsComponent.postSynthesize()

    expect(syncSkills).toHaveBeenCalledExactlyOnceWith({
      cwd: skillsComponent.project.outdir,
      agents: ['claude-code', 'cursor'],
      entries: [{ source: 'owner/repo', ref: SHA, skills: ['a'] }],
    })
  })

  test('can be turned off', () => {
    component({ sync: false }).postSynthesize()

    expect(syncSkills).not.toHaveBeenCalled()
  })
})

describe('skills task', () => {
  test('syncs with the CLI default for freezing the lock', () => {
    const { tasks } = synth({
      skills: [{ source: 'owner/repo', ref: SHA, skills: ['a'] }],
      agents: ['claude-code', 'cursor'],
    })['.projen/tasks.json']

    expect(tasks.skills).toMatchObject({
      name: 'skills',
      env: { DISABLE_TELEMETRY: '1', LC_ALL: 'C' },
      steps: [
        {
          exec: 'skills experimental_sync -a claude-code cursor -y --no-gitignore --include .',
        },
      ],
    })
  })
})
