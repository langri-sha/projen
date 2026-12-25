# @langri-sha/projen-project

Collection of [projen] templates for bootstraping monorepos and workspace
projects.

## Features

- managing [Beachball] configuration for publishing packages
- configures [Changesets] with [`projen-changesets`], to version and tag
  packages Beachball would not
- configures [PNPM] [workspaces]
- configures [Cargo] workspaces with [`projen-cargo`]
- configures [Dagger] modules with [`projen-dagger`], and derives the
  workspace's `dagger.toml` from the features a project enables
- configures [uv] workspaces with [`projen-uv`]
- configures [Ruff] with [`projen-ruff`]
- configures [ty] with [`projen-ty`]
- configures [`@langri-sha/tsconfig`] for TypeScript monorepos
- managing Git hooks with [`projen-husky`]
- configures extensive list of Git ignore patterns
- writes `package.repository` the way `npm pkg fix` spells it, so `owner/repo`
  becomes `git+https://github.com/owner/repo.git` and the check finds nothing to
  rewrite
- manages [code owners] with [`projen-codeowners`]
- configures [Worktrunk] worktree hooks with [`projen-worktrunk`]
- shares [Claude Code] settings with [`projen-claude`]
- declares and installs agent [skills] with [`projen-skills`], and with
  Renovate, moves a skill to each new release tag, or to the latest commit when
  it is pinned to a SHA
- writes GitHub issue forms and a pull request template with
  [`projen-github-templates`]
- compiles packages with [jsii] on request, to ship a `.jsii` assembly

## New projects

```sh
mkdir my-project && cd my-project && git init
pnpm dlx projen new --from @langri-sha/projen-project
pnpm install && pnpm exec projen
```

`projen new` sets `nodePackage`, which writes an ESM `package.json`. Node runs
the projenrc of every project itself, so you need Node 22.18 or later and no
`tsx`. Set `projenrcTsx` if the projenrc uses imports or syntax Node cannot run,
such as enums, extensionless imports or `.js` imports of `.ts` files, and
declare `tsx` yourself if your tasks run it.

## Node.js version

The preset chooses the Node.js release a root project develops and tests on: its
own, or the lowest one `package.minNodeVersion` allows when that is newer.
`devEngines.runtime` and the derived Dagger images follow it. To run on an older
major, set your own `devEngines.runtime` and override the images in
`dagger.workspace`.

The `@types/node` cap follows the declared version instead, so the typings offer
nothing your users may lack. Where you declare none, it follows the preset's
release.

projen writes `devEngines` from 0.99.30, and an older one leaves it out. pnpm's
global `node` follows the range whatever `onFail` says, and downloads a matching
release for commands run inside the project.

`engines.node` is your promise to your users, so the preset writes it only when
you declare `package.minNodeVersion`, as `>= <value>`; give it a plain version,
since a range or an alias makes an invalid one. To promise the release the
preset runs on, and follow it with each upgrade of the preset:

```ts
package: {
  minNodeVersion: Project.nodeVersion,
}
```

## Changesets

Given a `changesets` option, the preset writes `.changeset/config.json` through
[`projen-changesets`] and supplies `@changesets/cli`. Root projects only, and
not alongside `beachball`. `privatePackages` stays unset, so a private package
is neither versioned nor tagged until you opt in:

```ts
new Project({
  name: 'my-project',
  changesets: {
    config: { privatePackages: { version: true, tag: true } },
  },
})
```

## Dagger

A `dagger` option writes `dagger.toml` for the features the project enables:
`ci` and `projen`, plus `eslint`, `prettier`, `typescript` (with
`typeScriptConfig`), `vitest`, `beachball` and `changesets` for the option of
that name, and `actionlint` when `.github/workflows` has workflows. `ci` skips
the `projen` generator. Versions of the [`langri-sha/dagger`] modules live in
the preset and move with each release. With those options on, a plain TypeScript
library needs only:

```ts
new Project({
  name: 'my-project',
  dagger: {},
  eslint: {},
  prettier: {},
  typeScriptConfig: {},
})
```

`dagger.workspace` holds what the preset doesn't derive. Objects merge into the
derived ones and arrays replace them. `ignore` adds to the derived patterns, and
a module set to `null` is dropped. Modules the preset doesn't derive follow the
derived ones.

```ts
new Project({
  name: 'my-project',
  dagger: {
    workspace: {
      ignore: ['**/target'],
      modules: {
        terraform: { source: 'terraform' },
        prettier: { settings: { installFlags: ['--ignore-scripts'] } },
        eslint: null,
      },
    },
  },
})
```

Synthesis refuses to overwrite a `dagger.toml` that projen doesn't write. Move
what it has beyond the derived modules into `dagger.workspace` and delete the
file.

The file is the projenrc's alone: `dagger install` and `dagger settings` write
to it, and the next synthesis reverts them. `dagger.lock` stays the CLI's: after
the modules move, `dagger check -l` records the new refs in it, and the file is
yours to commit.

## Claude Code

Given a `claude` option, the preset writes `.claude/settings.json` through
[`projen-claude`]. Root projects only: Claude Code reads the file from the
directory it is started in, so a session started in a subproject does not see
it, and such a subproject wants a `Claude` component of its own. The preset adds
no settings of its own: permissions, model and attribution are yours to declare.

```ts
new Project({
  name: 'my-project',
  claude: {
    settings: {
      permissions: { deny: ['Read(./.env)'] },
    },
  },
})
```

Add to it afterwards with `project.claude?.addAllow('Bash(pnpm test:*)')` and
the other methods the component has.

## Worktrunk

Given a `worktrunk` option, the preset supplies a `pre-start` pipeline that
prepares each new worktree:

1. `sync` fetches the default branch and fast-forwards the new branch to it. It
   is skipped without a remote, for a branch created from another base, and for
   a worktree on an existing branch.
2. Once `sync` succeeds, `env` copies each tracked `.env.example` to a `.env`
   that is missing, alongside a command per toolchain that installs its
   dependencies from the lockfile: one named after the package manager (`pnpm`,
   `npm`, `yarn` or `bun`) for `package`, `cargo` for `cargo` and `uv` for `uv`,
   workspace members included.

The preset's `.gitignore` re-includes `.env.example`, which its deny-by-default
`.*` would otherwise hide. A step that fails stops the pipeline, so when `sync`
fails, for example offline, `env` and the installs do not run until
`wt hook pre-start` runs them.

A toolchain gets a command only when the root project configures it, so a crate
or a Python package in a subproject outside of a workspace gets none. The
`cargo` and `uv` commands fail rather than create or update a lockfile, so a
project commits `Cargo.lock` and `uv.lock` first.

A `pre-start` in `worktrunk.config`, in any form, replaces the pipeline whole,
while hooks for other events are written as given:

```ts
import { Project } from '@langri-sha/projen-project'

new Project({
  name: 'my-project',
  worktrunk: {
    config: { 'pre-start': { install: 'pnpm install --frozen-lockfile' } },
  },
})
```

To add to the pipeline instead, append a step, which runs once the steps before
it succeed: `project.worktrunk?.addStep('pre-start', { build: 'pnpm build' })`.
The event is already taken, so `addHook('pre-start', ...)` throws.

Worktrunk asks each teammate to approve a project's commands before it first
runs them, so no default runs unseen. It remembers approval by the exact text of
a command.

## GitHub templates

Given a `githubTemplates` option, the preset writes house-default templates
through [`projen-github-templates`], from the package's `templates/` directory:
bug report, feature request and maintenance issue forms, a template chooser and
a pull request template. Root projects only.

```ts
new Project({
  name: 'my-project',
  package: { repository: 'acme/my-project' },
  githubTemplates: {},
})
```

- The forms label issues `bug`, `enhancement` and `maintenance`. GitHub silently
  drops a label the repository lacks, so create them first.
- The chooser links to the repository's Discussions, unless `discussions` is
  `false`, and to reporting a security vulnerability. The links come from
  `package.repository`, and are left out when that is not a GitHub repository.
- With `beachball` or `changesets`, the pull request template's first section
  carries a checklist line about adding a change file.
- `exclude` lists repository paths of defaults to leave out, and `files` merges
  templates over the defaults, so one at the same path replaces the default
  whole, derived links and all.

The preset's `Project` writes no `.github/pull_request_template.md` of its own,
so nothing needs disabling. Projen's `NodeProject` does, and its
`pullRequestTemplate: false` is what to set there.

## jsii

Given a `jsii` option, the preset prepares the package to compile with [jsii],
so that its tarball carries a `.jsii` assembly. `tsconfig` names the build
configuration jsii compiles, which jsii validates with its `minimal` rule set:

```ts
new Project({
  name: 'my-project',
  package: {
    authorName: 'John Smith',
    repository: 'acme/my-project',
  },
  npmIgnore: {},
  jsii: { tsconfig: 'tsconfig.build.json' },
})
```

- jsii is added as a development dependency, left to Renovate to move.
- `types` points at the entrypoint, so the package keeps loading from source
  while `publishConfig` decides what the tarball ships. A package that publishes
  from `dist/` needs `publishConfig.types` as well as `publishConfig.main`.
- `prepublishOnly` runs `jsii --silence-warnings JSII6`, unless the project sets
  that script itself. A project that does can build its own command from the
  exported `jsiiCommand`.
- jsii requires a `constructs` peer for modules that expose its types. The
  preset supplies a [default peer range](./src/index.ts) unless the project
  declares its own. Projen pins a development dependency at the bottom of the
  peer range unless `peerDependencyOptions.pinnedDevDependency` is `false`.
- `npmIgnore` is required, and the assembly is kept out of the patterns that
  would drop it. Without a `.npmignore`, npm falls back to `.gitignore` and
  leaves `.jsii` out of the tarball.
- Synthesis fails without an `author` and a `repository`, which jsii requires.

The preset's own jsii assembly omits the `package` option, `Project`'s
`addSubproject` method, and its `gitattributes`, `package` and `projenrc`
properties.

## Upgrading projen

The preset supplies the projen version a project runs on, unless the project
declares its own. An upgrade of the preset can supply a new one, which the first
synthesis only installs after rendering the files with the version already
loaded. When installing moves projen, the preset synthesizes once more with the
installed version, so a single `pnpm exec projen` leaves files that the next
synthesis keeps.

## Release age

The preset exempts nothing from pnpm's `minimumReleaseAge`. A project that
trusts the preset's releases can exempt the preset and the `projen-` components
it depends on by spreading `Project.presetPackages`, which follows the
components as they are added or renamed:

```ts
import { Project } from '@langri-sha/projen-project'

new Project({
  name: 'my-project',
  pnpmWorkspace: {
    minimumReleaseAgeExclude: [...Project.presetPackages],
  },
})
```

[`projen-cargo`]: https://www.npmjs.com/package/projen-cargo
[`projen-changesets`]: https://www.npmjs.com/package/projen-changesets
[`projen-claude`]: https://www.npmjs.com/package/projen-claude
[`projen-codeowners`]: https://www.npmjs.com/package/projen-codeowners
[`projen-github-templates`]:
  https://www.npmjs.com/package/projen-github-templates
[`projen-dagger`]: https://www.npmjs.com/package/projen-dagger
[`projen-husky`]: https://www.npmjs.com/package/projen-husky
[`projen-ruff`]: https://www.npmjs.com/package/projen-ruff
[`projen-skills`]: https://www.npmjs.com/package/projen-skills
[`projen-ty`]: https://www.npmjs.com/package/projen-ty
[`projen-uv`]: https://www.npmjs.com/package/projen-uv
[`projen-worktrunk`]: https://www.npmjs.com/package/projen-worktrunk
[`@langri-sha/tsconfig`]: https://www.npmjs.com/package/@langri-sha/tsconfig
[beachball]: https://microsoft.github.io/beachball/
[changesets]: https://github.com/changesets/changesets
[cargo]: https://doc.rust-lang.org/cargo/
[claude code]: https://code.claude.com/docs/en/settings
[code owners]:
  https://docs.github.com/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners
[dagger]: https://dagger.io/
[`langri-sha/dagger`]: https://github.com/langri-sha/dagger
[pnpm]: https://pnpm.io
[projen]: https://projen.io/
[jsii]: https://aws.github.io/jsii/
[ruff]: https://docs.astral.sh/ruff/
[skills]: https://skills.sh
[ty]: https://docs.astral.sh/ty/
[uv]: https://docs.astral.sh/uv/
[workspaces]: https://pnpm.io/workspaces
[worktrunk]: https://worktrunk.dev
