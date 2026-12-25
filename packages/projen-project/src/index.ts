import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import * as path from 'node:path'

import type { IgnoreFileOptions } from 'projen'
import {
  Project as BaseProject,
  type ProjectOptions as BaseProjectOptions,
  type Dependency,
  DependencyType,
  IgnoreFile,
  javascript,
} from 'projen'
import type { BabelOptions } from 'projen-babel-config'
import { Babel } from 'projen-babel-config'
import type { BeachballOptions } from 'projen-beachball'
import { Beachball } from 'projen-beachball'
import { type CargoOptions, CargoPackage, CargoWorkspace } from 'projen-cargo'
import { Changesets, type ChangesetsOptions } from 'projen-changesets'
import { Claude, type ClaudeOptions } from 'projen-claude'
import { Codeowners, type CodeownersOptions } from 'projen-codeowners'
import { Dagger, type DaggerOptions } from 'projen-dagger'
import { EditorConfig, type EditorConfigOptions } from 'projen-editorconfig'
import type { ESLintOptions } from 'projen-eslint'
import { ESLint } from 'projen-eslint'
import {
  GitHubTemplates,
  type GitHubTemplatesOptions,
} from 'projen-github-templates'
import { Husky, type HuskyOptions } from 'projen-husky'
import type { JestConfigOptions } from 'projen-jest-config'
import { JestConfig } from 'projen-jest-config'
import { License } from 'projen-license'
import type { LintStagedOptions } from 'projen-lint-staged'
import { LintStaged } from 'projen-lint-staged'
import {
  LintSynthesized,
  type LintSynthesizedOptions,
} from 'projen-lint-synthesized'
import type { PnpmWorkspaceOptions } from 'projen-pnpm-workspace'
import { PnpmWorkspace } from 'projen-pnpm-workspace'
import type { PrettierOptions } from 'projen-prettier'
import { Prettier } from 'projen-prettier'
import { ReadmeFile, type ReadmeFileOptions } from 'projen-readme'
import { Renovate, type RenovateOptions } from 'projen-renovate'
import { Ruff, type RuffOptions } from 'projen-ruff'
import { Skills, type SkillsOptions } from 'projen-skills'
import { SWCConfig, type SWCConfigOptions } from 'projen-swcrc'
import { type SupportedPythonVersion, Ty, type TyOptions } from 'projen-ty'
import {
  TypeScriptConfig,
  type TypeScriptConfigOptions,
} from 'projen-typescript-config'
import { type UvOptions, UvPackage, UvWorkspace } from 'projen-uv'
import { Worktrunk, type WorktrunkOptions, pipeline } from 'projen-worktrunk'
import * as R from 'ramda'
import { major, satisfies, valid, validRange } from 'semver'

import {
  type DaggerWorkspaceOverrides,
  assertDaggerWorkspaceIsGenerated,
  deriveDaggerWorkspace,
  hasGitHubWorkflows,
  mergeDaggerWorkspace,
} from './lib/dagger.js'
import { GitAttributesFile } from './lib/gitattributes.js'
import { parseGitHubRepository } from './lib/github-repository.js'
import { defaultTemplates } from './lib/github-templates.js'
import type { NodePackageOptions } from './lib/index.js'
import { NodePackage, ProjenrcFile } from './lib/index.js'
import { NODE_VERSION } from './lib/node-version.js'
import {
  getNodeFloor,
  getToolingNodeVersion,
} from './lib/tooling-node-version.js'

export * from 'projen-typescript-config'

/**
 * The package manager assumed when a project does not name one.
 */
const DEFAULT_PACKAGE_MANAGER = javascript.NodePackageManager.PNPM

/**
 * The file `projen-renovate` writes, which no option sets.
 */
const RENOVATE_CONFIG_FILE = 'renovate.json5'

/**
 * The lock file the `skills` CLI writes at the root, which projen doesn't own.
 */
const SKILLS_LOCK_FILE = 'skills-lock.json'

/**
 * The shell command used to run the projen CLI, per package manager. Projen
 * itself defaults to `npx projen` regardless of the manager in use; generated
 * files should name the one the project is actually installed with.
 */
const PROJEN_COMMANDS: Record<javascript.NodePackageManager, string> = {
  [javascript.NodePackageManager.BUN]: 'bunx projen',
  [javascript.NodePackageManager.NPM]: 'npx projen',
  [javascript.NodePackageManager.PNPM]: 'pnpm exec projen',
  [javascript.NodePackageManager.YARN]: 'yarn projen',
  [javascript.NodePackageManager.YARN2]: 'yarn projen',
  [javascript.NodePackageManager.YARN_BERRY]: 'yarn projen',
  [javascript.NodePackageManager.YARN_CLASSIC]: 'yarn projen',
}

/**
 * The name of the command that installs dependencies in a worktree hook, per
 * package manager. The binary rather than the enum value, so that every yarn
 * version is `yarn`.
 */
const PACKAGE_MANAGER_BINARIES: Record<javascript.NodePackageManager, string> =
  {
    [javascript.NodePackageManager.BUN]: 'bun',
    [javascript.NodePackageManager.NPM]: 'npm',
    [javascript.NodePackageManager.PNPM]: 'pnpm',
    [javascript.NodePackageManager.YARN]: 'yarn',
    [javascript.NodePackageManager.YARN2]: 'yarn',
    [javascript.NodePackageManager.YARN_BERRY]: 'yarn',
    [javascript.NodePackageManager.YARN_CLASSIC]: 'yarn',
  }

/**
 * The `sync` command of the default `pre-start` pipeline. Worktrunk fails on
 * undefined variables, and leaves `remote` undefined in a repository with no
 * remote and `base` undefined for a worktree on an existing branch, so the
 * command is skipped there. Worktrunk approves a command by its exact text, so
 * editing it asks every teammate to approve it again.
 */
const WORKTRUNK_SYNC_COMMAND =
  '{% if remote and base and base == default_branch %}git fetch {{ remote }} {{ default_branch }} && git merge --ff-only --quiet {{ remote }}/{{ default_branch }}{% endif %}'

/**
 * Copies each tracked `.env.example` to a `.env` that is missing.
 */
const WORKTRUNK_ENV_COMMAND =
  'git ls-files -- ":(glob)**/.env.example" | while read -r example; do target=${example%.example}; [ -e "$target" ] || cp "$example" "$target"; done'

/**
 * How long a release must have been published before Renovate proposes it.
 *
 * This must stay at or above pnpm's own `minimumReleaseAge`, which has been a
 * built-in 24 hours since pnpm 11 (`minimum-release-age: 24 * 60` — pnpm counts
 * minutes, Renovate parses a duration string). pnpm re-verifies every lockfile
 * entry on install, so anything Renovate proposes below pnpm's cutoff fails
 * `pnpm install` until the release simply ages out of the window — a red default
 * branch that heals itself with no human action, which teaches people to re-run
 * failed jobs instead of reading them.
 *
 * Three days rather than a bare day: it leaves headroom should pnpm raise its
 * built-in, and it clears npm's 72-hour unpublish window, so a version cannot
 * vanish from under a merged update. That is the same reasoning behind
 * Renovate's own `npm:unpublishSafe` preset.
 */
const RENOVATE_MINIMUM_RELEASE_AGE = '3 days'

/**
 * What sits between the braces of the `cargo` option, to the depth where
 * `target` tables hold dependency tables that hold a dependency. A regular
 * expression cannot balance braces without limit, so a block nested deeper than
 * this is left unread rather than read wrongly. Renovate runs these on RE2,
 * which has no recursion either.
 */
const BRACE_BODY_PATTERN = Array.from({ length: 4 }).reduce<string>(
  (inner) => `(?:[^{}]|\\{${inner}\\})*`,
  '[^{}]*',
)

/**
 * Set on the synthesis that runs again after installing dependencies moved
 * projen, so that one which finds projen moved once more fails instead of
 * starting another.
 */
const RESYNTHESIZED_ENV = 'PROJEN_PROJECT_RESYNTHESIZED'

/**
 * The versions of the packages this preset supplies that it can support,
 * taken from its own `peerDependencies`.
 *
 * Read rather than restated so that the range a project is held to is the
 * same one the package publishes, and widening support stays a single edit
 * to `peerDeps` in `.projenrc.ts`.
 */
const SUPPORTED_VERSIONS: Record<string, string | undefined> =
  createRequire(import.meta.url)('../package.json').peerDependencies ?? {}

/**
 * The preset and the `projen-` components it depends on, behind
 * `Project.presetPackages`.
 *
 * Read from `dependencies` rather than restated, so a component added or
 * renamed there reaches every project that opts in, while the prefix keeps
 * third-party dependencies such as `ramda` out.
 */
const PRESET_PACKAGES: readonly string[] = (() => {
  const { name, dependencies = {} } = createRequire(import.meta.url)(
    '../package.json',
  ) as { name: string; dependencies?: Record<string, string> }

  return [
    name,
    ...Object.keys(dependencies)
      .filter((dependency) => dependency.startsWith('projen-'))
      .sort(),
  ]
})()

/**
 * Repositories that tag a release of all their Dagger modules at the root,
 * read by Renovate unless a project names its own.
 */
const ROOT_TAGGED_DAGGER_REPOSITORIES: readonly string[] = [
  'dagger/python',
  'langri-sha/dagger',
]

/**
 * Dagger options, with how Renovate reads the module refs.
 */
export interface ProjectDaggerOptions {
  /**
   * Engine version recorded in every module manifest, e.g. `v1.0.0-beta.26`.
   *
   * Required to declare a module. Renovate moves the pin here rather than in
   * the manifests, so this is the one place the repository names an engine.
   */
  readonly engineVersion?: DaggerOptions['engineVersion']

  /**
   * Module manifests to synthesize, keyed by the module directory.
   *
   * @default {}
   */
  readonly modules?: DaggerOptions['modules']

  /**
   * Overrides for the `dagger.toml` the preset derives from the options the
   * project enables: `ci` and `projen`, with `eslint`, `prettier`,
   * `typescript` (from `typeScriptConfig`), `vitest`, `beachball` and
   * `changesets` for the option of that name, and `actionlint` when
   * `.github/workflows` has workflows. Objects merge into the derived
   * ones and arrays replace them, except `ignore`, whose patterns add to the
   * derived ones. A module set to `null` is dropped, and one the preset does
   * not derive is added after the derived modules.
   *
   * Once synthesized, the projenrc is the only place to edit the file:
   * `dagger install`, `dagger settings` and the like still write to it, and
   * the next synthesis reverts them. `dagger.lock` stays the CLI's.
   *
   * @jsii ignore
   * @default - the derived workspace
   */
  readonly workspace?: DaggerWorkspaceOverrides

  /**
   * Repositories that tag a release of all their modules at the root,
   * `v<version>`, rather than each module as `<module>/v<version>`. Renovate
   * reads a ref such as `github.com/langri-sha/dagger/ci@v1.1.0` against
   * their root tags, while a ref that names its tag prefix,
   * `…/ci@ci/v0.1.0`, keeps reading that prefix.
   *
   * @default ['dagger/python', 'langri-sha/dagger']
   */
  readonly rootTaggedRepositories?: string[]
}

/**
 * Options for the preset's GitHub templates.
 */
export interface ProjectGitHubTemplatesOptions {
  /**
   * Link to the repository's Discussions from the template chooser.
   *
   * @default true
   */
  readonly discussions?: boolean

  /**
   * Repository paths of default templates to leave out, such as
   * `.github/ISSUE_TEMPLATE/03-maintenance.yml`. A path that is not a default
   * template is an error.
   */
  readonly exclude?: string[]

  /**
   * Templates by repository path, merged over the defaults. A template at the
   * path of a default replaces it whole, including a derived chooser's links.
   */
  readonly files?: GitHubTemplatesOptions['files']
}

/**
 * jsii, with its JSII6 warning silenced. It asks for a development dependency
 * on each peer, pinned to the floor of the peer range: `projen` sits above it
 * because it follows the current projen through Renovate, and a peer with no
 * development copy at all, such as `constructs`, is reported as `undefined`.
 * Pinning to the floor would build and test against an old projen.
 */
export const jsiiCommand = 'jsii --silence-warnings JSII6'

/**
 * Options for compiling the package with jsii, so that its tarball carries a
 * `.jsii` assembly.
 */
export interface ProjectJsiiOptions {
  /**
   * The TypeScript configuration jsii compiles with, relative to the project.
   * It must emit JavaScript and declarations, as `@langri-sha/tsconfig/build`
   * does, since jsii validates it with its `minimal` rule set.
   */
  readonly tsconfig: string
}

export interface ProjectOptions {
  /**
   * This is the name of your project.
   *
   * @default $BASEDIR
   */
  readonly name: BaseProjectOptions['name']

  /**
   * Manage an ESM package.
   * `package` is merged in, with `type: 'module'`. On a subproject, only
   * `type: 'module'` applies. `projen new` sets it, since it can only pass
   * primitive options.
   *
   * @default false
   * @pjnew true
   */
  readonly nodePackage?: boolean

  /**
   * Run the projenrc with `tsx`, and depend on it, instead of Node. Applies to
   * root projects only. Set it when the projenrc uses imports or syntax Node
   * cannot run, such as enums, extensionless imports or `.js` imports of `.ts`
   * files.
   *
   * @default false
   */
  readonly projenrcTsx?: boolean

  /**
   * Whether to commit the managed files by default.
   *
   * @default true
   */
  readonly commitGenerated?: BaseProjectOptions['commitGenerated']

  /**
   * Configuration options for .gitignore file.
   */
  readonly gitIgnoreOptions?: BaseProjectOptions['gitIgnoreOptions']

  /**
   * Configuration options for git.
   */
  readonly gitOptions?: BaseProjectOptions['gitOptions']

  /**
   * Configure logging options such as verbosity.
   *
   * @default {}
   */
  readonly logging?: BaseProjectOptions['logging']

  /**
   * The root directory of the project.
   *
   * @default "."
   */
  readonly outdir?: BaseProjectOptions['outdir']

  /**
   * The parent project, if this project is part of a bigger project.
   */
  readonly parent?: BaseProjectOptions['parent']

  /**
   * Generate a project tree file (`.projen/tree.json`) that shows all components and their relationships. Useful for understanding your project structure and debugging.
   *
   * @default false
   */
  readonly projectTree?: BaseProjectOptions['projectTree']

  /**
   * The shell command to use in order to run the projen CLI.
   *
   * @default - the package manager's projen command, such as "pnpm exec projen"
   */
  readonly projenCommand?: BaseProjectOptions['projenCommand']

  /**
   * Generate (once) .projenrc.json (in JSON). Set to `false` in order to disable .projenrc.json generation.
   *
   * @default false
   */
  readonly projenrcJson?: BaseProjectOptions['projenrcJson']

  /**
   * Options for .projenrc.json.
   *
   * @default - default options
   */
  readonly projenrcJsonOptions?: BaseProjectOptions['projenrcJsonOptions']

  /**
   * Pass in to set up Babel.
   */
  readonly babel?: BabelOptions

  /**
   * Pass in to set up Beachball.
   */
  readonly beachball?: BeachballOptions

  /**
   * Pass in to set up Cargo. Root projects get a workspace, subprojects a
   * crate in it.
   */
  readonly cargo?: CargoOptions

  /**
   * Pass in to set up Changesets, to version and tag a package Beachball
   * would not, such as a private one. Root projects only, and not alongside
   * `beachball`.
   *
   * The preset leaves `privatePackages` unset; opt in with
   * `changesets: { config: { privatePackages: { version: true, tag: true } } }`.
   */
  readonly changesets?: ChangesetsOptions

  /**
   * Pass in to write the Claude Code settings the repository shares, to
   * `.claude/settings.json`. Root projects only. Claude Code reads the file
   * from the directory it is started in, so a session started in a subproject
   * does not see the root's; give such a subproject a `Claude` component of
   * its own.
   *
   * The preset supplies no settings of its own.
   */
  readonly claude?: ClaudeOptions

  /**
   * Pass in to set up CODEOWNERS.
   */
  readonly codeowners?: CodeownersOptions

  /**
   * Pass in to set up Dagger modules. Root projects only — module
   * directories are relative to the workspace root.
   */
  readonly dagger?: ProjectDaggerOptions

  /**
   * EditorConfig options.
   */
  readonly editorConfig?: EditorConfigOptions

  /**
   * Pass in to configure ESLint.
   */
  readonly eslint?: ESLintOptions

  /**
   * Pass in to write the preset's issue forms, template chooser and pull
   * request template, through [`projen-github-templates`]. Root projects only.
   *
   * The chooser gets a link to the repository's Discussions and one for
   * reporting a security vulnerability, derived from `package.repository`, and
   * none of them when that is not a GitHub repository. With `beachball` or `changesets`,
   * the pull request template also reminds authors to add a change file.
   *
   * [`projen-github-templates`]: https://www.npmjs.com/package/projen-github-templates
   */
  readonly githubTemplates?: ProjectGitHubTemplatesOptions

  /**
   * Husky options.
   */
  readonly husky?: HuskyOptions

  /**
   * Configures Jest, when provided.
   */
  readonly jestConfig?: JestConfigOptions

  /**
   * Configures `lint-staged`, when provided.
   */
  readonly lintStaged?: LintStagedOptions

  /**
   * Pass in to compile the package with jsii, which writes a `.jsii` assembly
   * next to `package.json` and keeps it in the tarball. The package stays
   * loadable from source: `types` points at the entrypoint, so `publishConfig`
   * decides what the tarball's `main` and `types` are. A project that publishes
   * from `dist/` needs `publishConfig.types` as well as `publishConfig.main`.
   *
   * Adds jsii, and runs it from `prepublishOnly` unless the project sets that
   * script itself. Requires `npmIgnore`, since without a `.npmignore` npm falls
   * back to `.gitignore` and drops `.jsii`. jsii refuses to compile a package
   * without an `author` and a `repository`, so synthesis fails without them.
   */
  readonly jsii?: ProjectJsiiOptions

  /**
   * Options for the linting synthesized files.
   */
  readonly lintSynthesized?: LintSynthesizedOptions

  /**
   * Package configuration options.
   *
   * @jsii ignore
   */
  readonly package?: {
    /**
     * License copyright year.
     *
     * @default "Current full year"
     */
    copyrightYear?: string
  } & NodePackageOptions

  /**
   * PNPM workspaces to generate, if provided.
   */
  readonly pnpmWorkspace?: PnpmWorkspaceOptions

  /**
   * Pass in to configure Prettier.
   */
  readonly prettier?: PrettierOptions

  /**
   * Pass in to configure NPM ignore options.
   */
  readonly npmIgnore?: IgnoreFileOptions

  /**
   * Add a sample `README`.
   */
  readonly readme?: ReadmeFileOptions

  /**
   * Pass in to configure Renovate.
   */
  readonly renovate?: RenovateOptions

  /**
   * Pass in to configure Ruff. Root projects only: Ruff takes the nearest
   * configuration, so one at the root covers the whole workspace.
   *
   * With `lintStaged`, staged Python files are fixed and formatted on commit,
   * through `uv run --frozen` when `uv` is set, so ruff comes from `uv.lock`:
   * declare it in the workspace's `dev` group, or `uv run` falls back to
   * whatever ruff is on the `PATH`.
   */
  readonly ruff?: RuffOptions

  /**
   * Pass in to declare the agent skills the repository uses, installed by the
   * `skills` CLI after every synthesis. Root projects only.
   */
  readonly skills?: SkillsOptions

  /**
   * Pass in to configure SWC.
   */
  readonly swcrc?: SWCConfigOptions

  /**
   * Pass in to configure ty. Root projects only, like `ruff`.
   *
   * With `uv.pythonVersion` set, `environment.python-version` follows it; set
   * it to `null` to leave the version to ty.
   */
  readonly ty?: TyOptions

  /**
   * TypeScript configuration options.
   */
  readonly typeScriptConfig?: TypeScriptConfigOptions

  /**
   * Pass in to set up uv. Root projects get a workspace, subprojects a
   * package in it.
   */
  readonly uv?: UvOptions

  /**
   * Whether to test with Vitest. Root projects get Vitest and a `test` script
   * that runs it. Any project that sets it, subprojects included, lists
   * `*.test.*` and `__snapshots__/` in its own `.npmignore`, keeping test files
   * out of its tarball.
   */
  readonly vitest?: boolean

  /**
   * Whether to use Terrafom.
   */
  readonly withTerraform?: boolean

  /**
   * Configures Worktrunk, when provided. Supplies a default `pre-start`
   * pipeline, which a `pre-start` in `config`, in any form, replaces whole.
   */
  readonly worktrunk?: WorktrunkOptions
}

export class Project extends BaseProject {
  /**
   * The preset and the `projen-` components it depends on, for a project that
   * chooses to exempt them from pnpm's `minimumReleaseAge`:
   *
   * ```ts
   * pnpmWorkspace: {
   *   minimumReleaseAgeExclude: [...Project.presetPackages],
   * }
   * ```
   *
   * Never applied by default, since what a project trusts past its release age
   * is its own call. Static so that it can be read while the options are being
   * written, before the project exists.
   */
  static get presetPackages(): string[] {
    return [...PRESET_PACKAGES]
  }

  /**
   * The Node.js release the preset runs on, for a project that promises it to
   * its users:
   *
   * ```ts
   * package: {
   *   minNodeVersion: Project.nodeVersion,
   * }
   * ```
   *
   * Never applied to `engines` by default, since what a package supports is its
   * own promise.
   */
  static get nodeVersion(): string {
    return NODE_VERSION
  }

  babel?: Babel
  beachball?: Beachball
  cargo?: CargoPackage | CargoWorkspace
  changesets?: Changesets
  claude?: Claude
  codeowners?: Codeowners
  dagger?: Dagger
  editorConfig?: EditorConfig
  eslint?: ESLint
  githubTemplates?: GitHubTemplates
  husky?: Husky
  jestConfig?: JestConfig
  license?: License
  lintStaged?: LintStaged
  npmIgnore?: IgnoreFile
  /** @jsii ignore */
  override readonly gitattributes: GitAttributesFile
  /** @jsii ignore */
  package?: NodePackage
  pnpmWorkspace?: PnpmWorkspace
  prettier?: Prettier
  /** @jsii ignore */
  projenrc?: ProjenrcFile
  readme?: ReadmeFile
  renovate?: Renovate
  ruff?: Ruff
  skills?: Skills
  swcrc?: SWCConfig
  ty?: Ty
  typeScriptConfig?: TypeScriptConfig
  uv?: UvPackage | UvWorkspace
  worktrunk?: Worktrunk

  /**
   * Packages whose version this preset supplied because the project did not
   * declare one, collected by `#addDefaultDevDeps` and read by
   * `#configureRenovate` — which is why that hook runs last.
   */
  readonly #ownedDevDeps = new Set<string>()

  /**
   * The projen version installed when a root project starts synthesizing,
   * which is the one rendering its files.
   */
  #synthesizingProjenVersion?: string

  constructor(options: ProjectOptions) {
    const nodePackage = Boolean(options.nodePackage)

    if (nodePackage) {
      if (options.package?.type === 'commonjs') {
        throw new Error(
          'nodePackage makes the package ESM. Drop package.type, or drop nodePackage.',
        )
      }

      options = { ...options, package: { ...options.package, type: 'module' } }
    }

    super({
      // Resolved from the options rather than `this.package`, which does not
      // exist until `#configurePackage` runs further down.
      projenCommand: getProjenCommand(options),
      ...options,
      gitIgnoreOptions: getGitIgnoreOptions(options),
    })

    this.tryRemoveFile('.gitattributes')
    this.gitattributes = new GitAttributesFile(this)

    // Clean up tasks not required at top-level.
    this.tasks.removeTask('build')
    this.tasks.removeTask('compile')
    this.tasks.removeTask('eject')
    this.tasks.removeTask('package')
    this.tasks.removeTask('post-compile')
    this.tasks.removeTask('pre-compile')
    this.tasks.removeTask('watch')

    this.#configurePackage(options)
    this.#configureTypeScript(options)
    this.#configureSWC(options)
    this.#configureProjenrc(options, nodePackage)

    if (this.parent) {
      this.tryRemoveFile('.gitattributes')
      this.tasks.tryFind('default')?.reset()
      this.tasks.tryFind('install')?.reset()
      this.tasks.tryFind('install:ci')?.reset()
    }

    // Ahead of Prettier and Renovate, which both read the option: the SDK
    // writes files Prettier must not touch, and the engine version is pinned
    // in the projenrc where only a custom manager can reach it.
    this.#configureDagger(options)

    this.#configureESLint(options)
    this.#configurePrettier(options)

    this.#configureBabel(options)
    this.#configureCargo(options)
    this.#configureChangesets(options)
    this.#configureClaude(options)
    this.#configureCodeowners(options)
    this.#configureEditorConfig(options)
    this.#configureGitAttributes()
    this.#configureGitHubTemplates(options)
    this.#configureHusky(options)
    this.#configureJestConfig(options)
    this.#configureLicense(options)
    this.#configureLintStaged(options)
    this.#configureLintSynthesized(options)
    this.#configurePnpmWorkspace(options)
    this.#configureReadme(options)
    this.#configureRuff(options)
    this.#configureSkills(options)
    this.#configureTy(options)
    this.#configureUv(options)
    this.#configureVitest(options)
    this.#configureWorktrunk(options)
    this.#configureBeachball(options)
    this.#configureNpmIgnore(options)
    this.#configureJsii(options)
    this.#configureRenovate(options)
  }

  /**
   * Annotate generated files on root projects.
   */
  override annotateGenerated(glob: string): void {
    if (this.parent) {
      if (path.isAbsolute(glob)) {
        this.root.gitattributes.addAttributes(
          `/${path.relative(this.root.outdir, path.join(this.outdir, glob))}`,
          'linguist-generated',
        )
      }

      return
    }

    this.gitattributes.addAttributes(glob, 'linguist-generated')
  }

  override preSynthesize(): void {
    super.preSynthesize()

    if (!this.parent) {
      this.#synthesizingProjenVersion = this.#readInstalledProjenVersion()
    }

    this.#assertJsiiManifest()
    this.#populateTypeScriptProjectReferencesFromDependencies()
    this.#listDeclaredTypes()
  }

  /**
   * Synthesize again when installing dependencies moved projen, as when an
   * upgrade of this preset supplies a new version: the files were rendered by
   * the version already loaded, and the next synthesis would change them.
   * Runs after every component's post-synthesis, so nothing rendered by the
   * old version follows the new synthesis.
   */
  override postSynthesize(): void {
    super.postSynthesize()

    if (this.parent) {
      return
    }

    const synthesized = this.#synthesizingProjenVersion
    const installed = this.#readInstalledProjenVersion()

    if (!synthesized || !installed || synthesized === installed) {
      return
    }

    if (process.env[RESYNTHESIZED_ENV]) {
      throw new Error(
        `Installing dependencies moved projen from ${synthesized} to ${installed} again, after synthesizing again with projen ${process.env[RESYNTHESIZED_ENV]}.`,
      )
    }

    this.logger.info(
      `Synthesized with projen ${synthesized}, but installing dependencies moved it to ${installed}. Synthesizing again.`,
    )

    const { status } = spawnSync(this.projenCommand, {
      cwd: this.outdir,
      env: { ...process.env, [RESYNTHESIZED_ENV]: installed },
      shell: true,
      stdio: 'inherit',
    })

    if (status !== 0) {
      throw new Error(`Synthesizing again with projen ${installed} failed.`)
    }
  }

  get allSubprojects(): BaseProject[] {
    return this.root.node
      .findAll(0)
      .filter((node) => node !== this.root)
      .filter((node): node is BaseProject => node instanceof BaseProject)
  }

  get allSubprojectsKind(): Project[] {
    return this.allSubprojects.filter(
      (project): project is Project => project instanceof Project,
    )
  }

  /**
   * Add a subproject.
   *
   * @jsii ignore
   */
  addSubproject(
    projectOptions: ProjectOptions,
    ...compose: Array<(project: Project) => void>
  ): Project {
    const project = new Project({
      parent: this,
      ...projectOptions,
    })

    for (const callback of compose) {
      callback(project)
    }

    return project
  }

  /**
   * Find a project by it's name, e.g. `@acme/some`.
   */
  findSubproject(name: string): Project | undefined {
    return this.allSubprojectsKind.find((project) => project.name === name)
  }

  /**
   * Add development dependencies a feature needs, without overriding versions
   * the project declared for itself.
   *
   * Every `#configure*` hook runs after `#configurePackage` has registered
   * `package.devDeps`, and Projen's `Dependencies` is last-writer-wins, so an
   * unconditional `addDevDeps` silently replaces the version the project asked
   * for. That is invisible until a bot tries to upgrade one of these packages:
   * the bump is reverted by the next synthesis, the pull request merges as a
   * no-op, and the dependency is proposed again forever.
   *
   * A runtime declaration counts as well. The package is installed either way,
   * and a development pin beside it would only add a second version of it to
   * the manifest.
   */
  #addDefaultDevDeps(...specs: string[]) {
    for (const spec of specs) {
      // `MODULE[@VERSION]`, where `MODULE` may itself be scoped and so start
      // with an `@` of its own.
      const separator = spec.lastIndexOf('@')
      const name = separator > 0 ? spec.slice(0, separator) : spec
      const version = separator > 0 ? spec.slice(separator + 1) : '*'

      const declared =
        this.deps.tryGetDependency(name, DependencyType.BUILD) ??
        this.deps.tryGetDependency(name, DependencyType.RUNTIME)

      if (declared) {
        this.#assertSupported(declared)
        continue
      }

      // eslint-disable-next-line no-restricted-syntax
      this.package?.addDevDeps(spec)

      // A default that resolves rather than dictates — `*` takes whatever is
      // installed, `workspace:*` the sibling package — already tracks upgrades,
      // so leave those to the bot. A literal version is re-asserted on every
      // synthesis and is what #ownedDevDeps exists to protect.
      if (version !== '*' && !version.startsWith('workspace:')) {
        this.#ownedDevDeps.add(name)
      }
    }
  }

  /**
   * Fail synthesis when a project declares a version this preset cannot
   * support.
   *
   * A declared version only began taking effect in 0.23.0 — before that a
   * feature pin overwrote it, so a declaration could sit stale for a long
   * time with nothing to show for it. Honouring one of those now would
   * quietly move the project onto a version this preset was never built
   * against, and the failure surfaces later as an unexplained diff in a
   * generated file rather than as the downgrade it is.
   *
   * The bound is the preset's own `peerDependencies` entry, so the range is
   * declared in one reviewable place and widening support is a deliberate
   * edit rather than a number buried in a hook. Staying behind is fine as
   * long as the range allows it.
   *
   * Only concrete versions are checked. A range or `*` is the project asking
   * to resolve rather than naming a version, and `workspace:` is not semver
   * at all.
   */
  /**
   * Whether the package peers `name` and Projen leaves it to the project to
   * name a development copy. By default Projen pins one at the lowest version
   * the peer range allows, in which case there is nothing for this preset to
   * supply.
   */
  #peersUnpinned(name: string, { peerDependencyOptions }: NodePackageOptions) {
    return (
      peerDependencyOptions?.pinnedDevDependency === false &&
      this.deps.tryGetDependency(name, DependencyType.PEER) !== undefined
    )
  }

  /**
   * Fail synthesis when the version this preset supplied for development
   * falls outside the range the package peers it at.
   *
   * The supplied version moves with this preset and the range with the
   * project, so nothing else would notice them drifting apart: the package
   * would test against a copy it tells its consumers it does not support.
   * A version the project declared itself is not checked here; that is its
   * own to keep in line.
   */
  #assertPeerCovered(name: string) {
    const peer = this.deps.tryGetDependency(name, DependencyType.PEER)
    const supplied = this.#ownedDevDeps.has(name)
      ? this.deps.tryGetDependency(name, DependencyType.BUILD)
      : undefined

    if (
      !peer?.version ||
      !supplied?.version ||
      !validRange(peer.version) ||
      satisfies(supplied.version, peer.version)
    ) {
      return
    }

    throw new Error(
      `${this.name} peers ${name}@${peer.version}, but the ${name}@${supplied.version} this preset supplies for development is outside that range.\n\n` +
        `Declare ${name} in \`package.devDeps\` at a version the range allows, or widen the range to include ${supplied.version}.`,
    )
  }

  #assertSupported({ name, type, version: declared }: Dependency) {
    const supported = SUPPORTED_VERSIONS[name]

    if (!declared || !supported || !valid(declared)) {
      return
    }

    if (satisfies(declared, supported)) {
      return
    }

    const option =
      type === DependencyType.RUNTIME ? 'package.deps' : 'package.devDeps'

    throw new Error(
      `This project declares ${name}@${declared}, which @langri-sha/projen-project does not support — its peer range is ${supported}.\n\n` +
        `Raise the declaration to satisfy ${supported}, or remove it from \`${option}\` and take the version the preset supplies.`,
    )
  }

  #configureBabel({ babel, package: pkg }: ProjectOptions) {
    if (!babel) {
      return
    }

    const defaults: BabelOptions = {
      filename: pkg?.type === 'module' ? 'babel.config.js' : 'babel.config.mjs',
      options: {
        presets: ['@langri-sha/babel-preset'],
      },
    }

    if (!this.parent) {
      this.#addDefaultDevDeps('@babel/core@8.1.9')

      if (this.name !== '@langri-sha/babel-preset') {
        this.#addDefaultDevDeps('@langri-sha/babel-preset@0.6.11')
      }
    }

    this.babel = new Babel(this, deepMerge(defaults, babel))

    this.typeScriptConfig?.addFile(this.babel.path)
  }

  /**
   * The config files of the components enabled so far, named from their own
   * paths. Call it after those components, and name `renovate.json5` here
   * alone, since `#configureRenovate` runs after and its component hard-codes
   * the filename.
   */
  #componentConfigFiles({ renovate }: ProjectOptions): string[] {
    return [
      this.eslint?.path,
      this.prettier?.path,
      this.lintStaged?.path,
      renovate && !this.parent ? RENOVATE_CONFIG_FILE : undefined,
      this.tryFindFile('CODEOWNERS')?.path,
      this.pnpmWorkspace?.path,
      this.dagger?.workspace?.path,
      ...(this.dagger ? ['dagger.lock'] : []),
    ].filter((file): file is string => Boolean(file))
  }

  #configureBeachball(options: ProjectOptions) {
    const { beachball, editorConfig, npmIgnore, package: pkg } = options

    if (!beachball || this.parent) {
      return
    }

    const filename =
      pkg?.type === 'module' ? 'beachball.config.cjs' : 'beachball.config.js'

    const defaults: BeachballOptions = {
      filename,
      config: {
        branch: 'origin/main',
        gitTags: false,
        ignorePatterns: [
          '*.test.*',
          '.*/**',
          '__snapshots__/',
          'dist/',
          'node_modules/',
          ...(editorConfig ? ['.editorconfig'] : []),
          ...(this.tryFindFile('.gitattributes') ? ['.gitattributes'] : []),
          ...(npmIgnore && this.tryFindFile('.gitignore')
            ? ['.gitignore']
            : []),
          ...(this.prettier ? ['.prettierignore'] : []),
          '**/.projen/**',
          filename,
          ...this.#componentConfigFiles(options),
          ...(this.skills ? [SKILLS_LOCK_FILE] : []),
          ...[
            this.projenrc?.filePath,
            this.typeScriptConfig?.path,
            this.babel?.path,
            this.package?.packageManager === javascript.NodePackageManager.PNPM
              ? this.package.lockFile
              : undefined,
          ].filter((file): file is string => Boolean(file)),
        ],
      },
    }

    const merged = deepMerge(defaults, beachball)
    const ignorePatterns = merged.config?.ignorePatterns

    this.beachball = new Beachball(this, {
      ...merged,
      config: {
        ...merged.config,
        ignorePatterns: ignorePatterns && [...new Set(ignorePatterns)],
      },
    })

    this.prettier?.ignore.addPatterns('CHANGELOG.md')
    this.#addDefaultDevDeps('beachball@2.66.0')
    this.typeScriptConfig?.addFile(this.beachball!.path)
  }

  /**
   * Set up Cargo, as a workspace at the root and as a crate in it below.
   *
   * A crate inherits exactly the keys the workspace offers in
   * `[workspace.package]`, so that the edition, licence and authorship are
   * declared once and a crate that wants its own still says so. It registers
   * itself as a member on the way, which is the pairing that otherwise drifts:
   * a subproject added here and a path forgotten over there.
   */
  #configureCargo({ cargo }: ProjectOptions) {
    if (!cargo) {
      return
    }

    // The option is the union of what either component takes, so each branch
    // has to drop the other's keys. Anything left over is written out as a
    // manifest key, where Cargo either warns about it or takes it seriously.
    const { deny, rustfmt, sampleCode, toolchain, ...manifest } = cargo

    if (!this.parent) {
      const defaults: CargoOptions = {
        workspace: {
          resolver: '3',
          package: {
            edition: '2024',
          },
        },
      }

      this.cargo = new CargoWorkspace(
        this,
        deepMerge(defaults, { ...manifest, deny, rustfmt, toolchain }),
      )

      return
    }

    const workspace =
      this.root instanceof Project && this.root.cargo instanceof CargoWorkspace
        ? this.root.cargo
        : undefined

    const inherited = Object.fromEntries(
      (workspace?.inheritable ?? []).map((key) => [key, { workspace: true }]),
    )

    this.cargo = new CargoPackage(this, {
      ...manifest,
      sampleCode,
      package: {
        ...inherited,
        ...cargo.package,
      },
    })

    workspace?.addMember(
      path.relative(this.root.outdir, this.outdir).split(path.sep).join('/'),
    )
  }

  #configureChangesets({ beachball, changesets }: ProjectOptions) {
    if (beachball && changesets) {
      throw new Error(
        'Set only one of `beachball` and `changesets`: both would own the change files and the changelogs.',
      )
    }

    if (!changesets || this.parent) {
      return
    }

    this.changesets = new Changesets(this, changesets)

    this.prettier?.ignore.addPatterns('CHANGELOG.md')
    this.#addDefaultDevDeps('@changesets/cli@3.2.0')
  }

  #configureClaude({ claude }: ProjectOptions) {
    if (!claude || this.parent) {
      return
    }

    this.claude = new Claude(this, claude)
  }

  #configureCodeowners({ codeowners: codeownersOptions }: ProjectOptions) {
    if (!codeownersOptions) {
      return
    }

    this.codeowners = new Codeowners(this, codeownersOptions)
  }

  #configureDagger({
    beachball,
    changesets,
    dagger,
    eslint,
    package: pkg,
    prettier,
    typeScriptConfig,
    vitest,
  }: ProjectOptions) {
    if (!dagger || this.parent) {
      return
    }

    assertDaggerWorkspaceIsGenerated(this.outdir)

    this.dagger = new Dagger(this, {
      ...dagger,
      workspace: mergeDaggerWorkspace(
        deriveDaggerWorkspace({
          actionlint: hasGitHubWorkflows(this.outdir),
          beachball: Boolean(beachball),
          changesets: Boolean(changesets),
          eslint: Boolean(eslint),
          prettier: Boolean(prettier),
          typescript: Boolean(typeScriptConfig),
          vitest: Boolean(vitest),
          nodeVersion: pkg?.minNodeVersion,
        }),
        dagger.workspace,
      ),
    })
  }

  #configureEditorConfig({
    editorConfig: editorConfigOptions,
    uv,
  }: ProjectOptions) {
    if (!editorConfigOptions || this.parent) {
      return
    }

    const defaults: EditorConfigOptions = {
      '*': {
        charset: 'utf-8',
        end_of_line: 'lf',
        indent_style: 'space',
        indent_size: 2,
        insert_final_newline: true,
        trim_trailing_whitespace: true,
      },
      Dockerfile: {
        indent_style: 'tab',
      },
      // What ruff formats Python to. It ignores EditorConfig, so editors
      // indenting at anything else are corrected on every format.
      ...(uv && {
        '*.{py,pyi}': {
          indent_style: 'space',
          indent_size: 4,
        },
      }),
    }

    this.editorConfig = new EditorConfig(
      this,
      deepMerge(defaults, editorConfigOptions),
    )

    this.prettier?.ignore.addPatterns('!.editorconfig')
  }

  #configureGitAttributes() {
    this.annotateGenerated('/.gitignore')
    this.annotateGenerated('/.projen/**')
    this.annotateGenerated(`/${this.gitattributes.path}`)
  }

  #configureGitHubTemplates({
    beachball,
    changesets,
    githubTemplates,
    package: pkg,
  }: ProjectOptions) {
    if (!githubTemplates || this.parent) {
      return
    }

    const { discussions = true, exclude = [], files } = githubTemplates

    this.githubTemplates = new GitHubTemplates(this, {
      files: {
        ...defaultTemplates({
          beachball: Boolean(beachball),
          changesets: Boolean(changesets),
          discussions,
          exclude,
          repository: parseGitHubRepository(pkg?.repository),
        }),
        ...files,
      },
    })
  }

  #configureESLint({ eslint, package: pkg }: ProjectOptions) {
    if (!eslint) {
      return
    }

    const defaults: ESLintOptions = {
      filename:
        pkg?.type === 'module' ? 'eslint.config.js' : 'eslint.config.mjs',
      ignorePatterns: ['**/.*', '**/dist/'],
      extends: '@langri-sha/eslint-config',
    }

    if (!this.parent) {
      this.#addDefaultDevDeps('eslint@10.17.0')

      if (this.name !== '@langri-sha/eslint-config') {
        this.#addDefaultDevDeps('@langri-sha/eslint-config@0.13.0')
      }
    }

    this.eslint = new ESLint(this, deepMerge(defaults, eslint))

    if (this.projenrc?.filePath) {
      this.eslint.ignorePatterns.push(`!${this.projenrc.filePath}`)
    }

    this.typeScriptConfig?.addFile(this.eslint.path)
  }

  #configureHusky({ husky: huskyOptions }: ProjectOptions) {
    if (!huskyOptions || this.parent) {
      return
    }

    this.husky = new Husky(this, huskyOptions)

    this.#addDefaultDevDeps('husky@9.1.7')
    this.package?.setScript('prepare', 'husky')
    this.tryFindObjectFile('package.json')?.addDeletionOverride('pnpm')
  }

  #configureJestConfig({ jestConfig: jestConfigOptions }: ProjectOptions) {
    if (!jestConfigOptions || this.parent) {
      return
    }

    this.#addDefaultDevDeps('jest@30.5.2')
    this.jestConfig = new JestConfig(this, jestConfigOptions)

    this.typeScriptConfig?.addFile(this.jestConfig.path)
  }

  /**
   * After `#configureNpmIgnore`, whose leading `.*` would otherwise drop the
   * assembly from the tarball. The version is left to Renovate, since a pin
   * written here by a subproject is out of reach of the owned-versions rule.
   */
  #configureJsii({ jsii }: ProjectOptions) {
    if (!jsii || !this.package) {
      return
    }

    if (!this.npmIgnore) {
      throw new Error(
        'Compiling with jsii needs `npmIgnore`, or npm falls back to `.gitignore` and drops `.jsii` from the tarball. Set `npmIgnore` in the project',
      )
    }

    this.#addDefaultDevDeps('jsii@*')

    if (!this.deps.tryGetDependency('constructs', DependencyType.PEER)) {
      this.deps.addDependency('constructs@^10.5.0', DependencyType.PEER)
    }

    this.package.addField('types', this.package.entrypoint)
    this.package.addField('jsii', {
      tsconfig: jsii.tsconfig,
      validateTsconfig: 'minimal',
    })
    this.package.setScript('prepublishOnly', jsiiCommand)

    this.npmIgnore.include('/.jsii')
  }

  /**
   * Read once the project has had its say, since `author` and `repository`
   * often arrive from a callback after construction.
   */
  #assertJsiiManifest() {
    const manifest: Record<string, unknown> | undefined = this.package?.manifest

    if (!manifest?.jsii) {
      return
    }

    const missing = ['author', 'repository'].filter((field) => !manifest[field])

    if (missing.length) {
      throw new Error(
        `${this.name} compiles with jsii, which refuses a package without ${missing.join(' and ')}. Set \`package.authorName\` and \`package.repository\` in the project, or add the field before synthesis.`,
      )
    }
  }

  #configureLicense({ package: pkg }: ProjectOptions) {
    if (!pkg?.license) {
      return
    }

    if (!pkg.authorName) {
      throw new Error(
        'Missing package author name. Set `package.authorName` in the project',
      )
    }

    this.license = new License(this, {
      spdx: pkg.license,
      copyrightHolder: [
        pkg.authorName,
        pkg.authorEmail ? `<${pkg.authorEmail}>` : undefined,
        pkg.authorUrl ? `(${pkg.authorUrl})` : undefined,
      ]
        .filter(Boolean)
        .join(' '),
      year: pkg.copyrightYear ?? new Date().getFullYear().toString(),
    })
  }

  #configureLintStaged({ lintStaged, package: pkg, ruff, uv }: ProjectOptions) {
    if (!lintStaged) {
      return
    }

    const defaults: LintStagedOptions = {
      filename:
        pkg?.type === 'module'
          ? 'lint-staged.config.js'
          : 'lint-staged.config.mjs',
      extends: '@langri-sha/lint-staged',
    }

    if (!this.parent) {
      this.#addDefaultDevDeps('lint-staged@17.7.1')

      if (this.name !== '@langri-sha/lint-staged') {
        this.#addDefaultDevDeps('@langri-sha/lint-staged@0.9.11')
      }
    }

    // ruff is configured at the root alone, but lint-staged runs the nearest
    // configuration to each staged file, so a subproject's runs ruff as well.
    const root = this.root instanceof Project ? this.root : undefined
    const withRuff = this.parent ? root?.ruff : ruff
    const withUv = uv ?? (this.parent ? root?.uv : undefined)

    // ruff fixes before it formats, so that the formatter has the last word.
    // lint-staged names the files, which ruff checks even where the project
    // excludes them unless forced to exclude. Since 17.6 it also stages every
    // file a task changes, so `uv run` must not re-lock the workspace.
    const ruffCommand = withUv ? 'uv run --frozen ruff' : 'ruff'
    const python = withRuff
      ? {
          '*.{py,pyi}': [
            `${ruffCommand} check --fix --force-exclude`,
            `${ruffCommand} format --force-exclude`,
          ],
        }
      : {}

    const { config, ...options } = deepMerge(defaults, lintStaged)

    // Spread rather than merged, so that a project's own glob replaces these
    // the way it replaces those of the configuration it extends.
    this.lintStaged = new LintStaged(this, {
      ...options,
      config: { ...python, ...config },
    })

    this.typeScriptConfig?.addFile(this.lintStaged!.path)
  }

  #configureLintSynthesized({
    eslint,
    lintSynthesized,
    prettier,
  }: ProjectOptions) {
    if (!lintSynthesized) {
      return
    }

    const defaults: LintSynthesizedOptions = {
      'package.json': 'pnpx sort-package-json',
      ...(eslint && {
        '*.{js,cjs,mjs,jsx,ts,cts,mts,tsx}': 'pnpm eslint --fix',
      }),
      ...(prettier && { '*': 'pnpm prettier --write --ignore-unknown' }),
    }

    new LintSynthesized(this, deepMerge(defaults, lintSynthesized))
  }

  #configureNpmIgnore(options: ProjectOptions) {
    const { typeScriptConfig, jestConfig, npmIgnore, vitest } = options

    if (!npmIgnore) {
      return
    }

    const defaults: IgnoreFileOptions = {
      ignorePatterns: [
        '.*',
        ...(jestConfig || vitest ? ['*.test.*', '__snapshots__/'] : []),
        ...(typeScriptConfig ? ['tsconfig*.json'] : []),
        ...[
          this.beachball?.path,
          ...this.#componentConfigFiles(options),
          this.babel?.path,
          this.skills ? SKILLS_LOCK_FILE : undefined,
        ]
          .filter((file): file is string => Boolean(file))
          .map((file) => `/${file}`),
        ...(this.beachball ? ['/change/'] : []),
      ],
    }

    const merged = deepMerge(defaults, npmIgnore)

    this.npmIgnore = new IgnoreFile(this, '.npmignore', {
      ...merged,
      ignorePatterns: [...new Set(merged.ignorePatterns)],
    })
  }

  #configurePackage({ package: pkg }: ProjectOptions) {
    if (!pkg) {
      return
    }

    const defaults: NodePackageOptions = {
      addPackageManagerToDevEngines: false,
      entrypoint: 'src/index.ts',
      packageManager: DEFAULT_PACKAGE_MANAGER,
    }

    const manifest = deepMerge(defaults, pkg)

    this.package = new NodePackage(
      this,
      this.parent
        ? manifest
        : {
            ...manifest,
            // `setup-node` reads this ahead of the open-ended `engines`, so CI
            // stays on the major. `ignore`, as npm otherwise refuses to run on
            // any other. A runtime the project declares replaces this one.
            devEngines: {
              runtime: {
                name: 'node',
                version: `^${getToolingNodeVersion(pkg.minNodeVersion)}`,
                onFail: 'ignore',
              },
              ...manifest.devEngines,
            },
          },
    )

    // Projen 0.99.41 and later write their own default pnpm into every
    // manifest, which is not the version a project runs.
    if (
      this.package.packageManager === javascript.NodePackageManager.PNPM &&
      pkg.pnpmVersion === undefined
    ) {
      this.package.addField('packageManager', undefined)
    }

    if (!this.parent) {
      this.#addDefaultDevDeps('@langri-sha/projen-project@*')
    }

    // A root project is loaded by Projen. A subproject only needs a copy of
    // its own when it peers Projen and Projen has been told not to pin one
    // from the peer range, which would otherwise leave it resolving whatever
    // the root, or the package manager's peer installation, happens to
    // provide.
    if (!this.parent || this.#peersUnpinned('projen', pkg)) {
      this.#addDefaultDevDeps('projen@0.104.1')
    }

    this.#assertPeerCovered('projen')

    this.package.removeScript('start')
    this.package.removeScript('test')

    if (this.parent) {
      this.package.removeScript('default')

      if (
        this.package.packageManager === javascript.NodePackageManager.PNPM &&
        !pkg.pnpmOptions?.workspaceYamlOptions &&
        !pkg.allowScripts?.length
      ) {
        this.gitignore.removePatterns('!/pnpm-workspace.yaml')
      }
    }
  }

  #configurePnpmWorkspace({ pnpmWorkspace, swcrc }: ProjectOptions) {
    if (!pnpmWorkspace) {
      return
    }

    const defaults: PnpmWorkspaceOptions = {
      allowBuilds: {
        '@parcel/watcher': false,
        '@swc/core': Boolean(swcrc),
        esbuild: false,
        'unrs-resolver': false,
      },
    }

    this.pnpmWorkspace = new PnpmWorkspace(
      this,
      deepMerge(defaults, pnpmWorkspace),
    )
  }

  #configurePrettier({ prettier, package: pkg }: ProjectOptions) {
    if (!prettier || this.parent) {
      return
    }

    const defaults: PrettierOptions = {
      filename:
        pkg?.type === 'module' ? 'prettier.config.js' : 'prettier.config.mjs',
      extends: '@langri-sha/prettier',
      ignorePatterns: ['.*', 'dist/'],
    }

    this.#addDefaultDevDeps('prettier@3.9.9')

    if (this.name !== '@langri-sha/prettier') {
      this.#addDefaultDevDeps('@langri-sha/prettier@0.4.11')
    }

    this.prettier = new Prettier(this, deepMerge(defaults, prettier))

    if (this.projenrc?.filePath) {
      this.prettier.ignore.include(this.projenrc.filePath)
    }

    if (this.package?.packageManager === javascript.NodePackageManager.PNPM) {
      this.prettier.ignore.addPatterns('pnpm-lock.yaml')
    }

    this.typeScriptConfig?.addFile(this.prettier!.path)
  }

  #configureProjenrc(
    { package: pkg, projenrcTsx }: ProjectOptions,
    nodePackage: boolean,
  ) {
    this.projenrc = new ProjenrcFile(this, {
      filename: pkg?.type === 'module' ? '.projenrc.ts' : '.projenrc.mts',
      package: pkg,
      nodePackage,
      tsx: projenrcTsx,
    })

    if (!this.parent) {
      this.typeScriptConfig?.addFile(this.projenrc.filePath)

      if (this.package && this.projenrc.runner === 'tsx') {
        this.#addDefaultDevDeps('tsx@4.23.16')
      }
    }
  }

  #configureReadme({ readme }: ProjectOptions) {
    if (!readme) {
      return
    }

    this.readme = new ReadmeFile(this, readme)
  }

  #configureRenovate({
    cargo,
    dagger,
    renovate: renovateOptions,
    package: pkg,
    skills,
    uv,
  }: ProjectOptions) {
    if (!renovateOptions || this.parent) {
      return
    }

    // The `node` datasource below is LTS-gated, but the npm datasource that
    // manages `@types/node` is not, so the typings otherwise jump to each new
    // Node major the day DefinitelyTyped publishes it. Constrain them to the
    // major `minNodeVersion` promises, or the preset's where it promises none.
    const nodeTypesMajor =
      pkg && major(getNodeFloor(pkg.minNodeVersion) ?? NODE_VERSION)

    const defaults: RenovateOptions = {
      configMigration: true,
      extends: ['config:recommended'],
      labels: ['dependencies'],
      minimumReleaseAge: RENOVATE_MINIMUM_RELEASE_AGE,
      reviewersFromCodeOwners: true,
      lockFileMaintenance: {
        enabled: true,
      },
      ...(this.package?.packageManager === javascript.NodePackageManager.PNPM
        ? { postUpdateOptions: ['pnpmDedupe'] }
        : {}),
      packageRules: [
        {
          description: 'Prioritize updates in Projen configurations',
          matchFileNames: ['/\\.?projen.*\\.(js|cjs|mjs|ts|mts|cts)$/'],
          enabled: true,
        },
        ...(nodeTypesMajor
          ? [
              {
                description:
                  'Keep Node.js typings on the oldest major the project supports',
                matchPackageNames: ['@types/node'],
                allowedVersions: `^${nodeTypesMajor}`,
              },
            ]
          : []),
        // The manifest carries these versions only because this preset put
        // them there. Left enabled, every upgrade Renovate proposed against it
        // would be undone by the next synthesis and reopened on the run after
        // that. They are upgraded where they are written instead, in this
        // preset, and reach projects with its next release.
        //
        // Scoped to the npm manager, which is the one reading the manifest and
        // the lockfile. The custom managers above read `.projenrc` files —
        // including this preset's own sources, where these pins are declared —
        // and must stay enabled or the versions could never move at all.
        //
        // Declaring one of these in `.projenrc.ts` takes it off this list, and
        // `#addDefaultDevDeps` then leaves that version alone — so opting a
        // package back into upgrades here is a one-line change over there.
        ...(this.#ownedDevDeps.size
          ? [
              {
                description:
                  'Versions owned by @langri-sha/projen-project. Declare the dependency in `.projenrc.ts` to manage it here instead',
                matchManagers: ['npm'],
                matchPackageNames: [...this.#ownedDevDeps].sort(),
                enabled: false,
              },
            ]
          : []),
        ...(pkg
          ? [
              {
                description:
                  'Projen writes the Node.js ranges in package.json, so change them in the projenrc',
                matchManagers: ['npm'],
                matchDatasources: ['node-version'],
                enabled: false,
              },
            ]
          : []),
        ...(dagger
          ? [
              {
                description:
                  'Move every Dagger module off one engine release at a time',
                groupName: 'Dagger engine',
                groupSlug: 'dagger-engine',
                matchDepNames: ['dagger/dagger'],
              },
              {
                description:
                  'Move the langri-sha/dagger modules together, as they are released in lockstep',
                groupName: 'langri-sha Dagger modules',
                groupSlug: 'langri-sha-dagger-modules',
                matchDepNames: ['github.com/langri-sha/dagger/**'],
              },
            ]
          : []),
        // Synthesis writes every requirement into the manifests, so a range
        // Renovate rewrote there would be put back by its next run. Held to
        // the declared ranges, pep621 still moves `uv.lock`, by lock-file
        // updates and maintenance alike.
        //
        // A floor or a pin is the exception, because the projenrc manager
        // below raises it in the projenrc and pep621 in the manifest to the
        // same value, on the same branch. That manager reads a bare version, as
        // Renovate ignores `rangeStrategy` for custom managers, so the rule
        // applies to the single-clause forms where a bare version and `bump`
        // agree. A bound that has a ceiling, a compatible release or an
        // exclusive bound stays an edit to the projenrc. `matchDatasources`
        // keeps pep621's `requires-python` out, whose datasource is
        // `python-version`: `>=3.14` would otherwise rise with every Python
        // release.
        //
        // pep621 normalizes the names in `dependency-groups` and
        // `optional-dependencies` and keeps the rest as written, while the
        // default branch topic keeps `_` and `.`. One package could then be
        // split over two branches, each holding half of the change, so every
        // pypi branch is keyed on the normalized name.
        ...(uv
          ? [
              {
                description:
                  'Synthesis writes the pyproject.toml manifests and reverts edits to them. Move only what uv.lock pins, within the ranges they declare',
                matchManagers: ['pep621'],
                rangeStrategy: 'in-range-only' as const,
              },
              {
                description:
                  'Raise Python floors and pins with each release, in the pyproject.toml manifests and in the projenrc they are synthesized from',
                matchCurrentValue: '/^(?:>=|==)[\\w.+!-]+$/',
                matchDatasources: ['pypi'],
                matchManagers: ['pep621'],
                rangeStrategy: 'bump' as const,
              },
              {
                description:
                  'Name the branch for the normalized package name, so the projenrc and the manifests are updated together whichever way a name is spelled',
                matchDatasources: ['pypi'],
                branchTopic:
                  "{{{replace '[-_.]+' '-' depNameSanitized}}}-{{{newMajor}}}{{#if separateMinorPatch}}{{#if isPatch}}.{{{newMinor}}}{{/if}}{{/if}}{{#if separateMultipleMinor}}{{#if isMinor}}.{{{newMinor}}}{{/if}}{{/if}}.x{{#if isLockfileUpdate}}-lockfile{{/if}}",
              },
            ]
          : []),
        // git-refs reports no release dates, so under the default
        // `timestamp-required` the release age above would hold every skill
        // bump pending for good. Scoped to the skills manager's dep type.
        ...(skills
          ? [
              {
                description:
                  'Skill commits carry no release date. Propose them without waiting out the release age',
                matchManagers: ['custom.regex'],
                matchDepTypes: ['skills'],
                minimumReleaseAgeBehaviour: 'timestamp-optional' as const,
              },
            ]
          : []),
      ],
      customManagers: [
        {
          customType: 'regex',
          datasourceTemplate: 'node',
          depNameTemplate: 'node',
          versioningTemplate: 'node',
          currentValueTemplate: '>= {{currentValue}}',
          managerFilePatterns: ['/\\.?projen.*.(js|cjs|mjs|ts|mts|cts)$/'],
          matchStrings: ["minNodeVersion:\\s*'(?<currentValue>[^']+)'"],
        },
        {
          customType: 'regex',
          datasourceTemplate: 'npm',
          managerFilePatterns: ['/\\.?projen.*.(js|cjs|mjs|ts|mts|cts)$/'],
          matchStringsStrategy: 'recursive',
          matchStrings: [
            // `#addDefaultDevDeps` is this package's own private helper, and
            // the private-name `#` sits between the dot and the method name.
            // It is matched here so the pins it carries stay upgradable; the
            // paths of the files declaring them contain `projen`, so they are
            // covered by `managerFilePatterns` above.
            '\\.#?(?<depType>addDeps|addDevDeps|addPeerDeps|addDefaultDevDeps)\\([^)]*\\)',
            "'(?<depName>@?[\\w-\\/]+)@(?<currentValue>[^']+)'",
          ],
          // Anything that is not explicitly a runtime or peer dependency is a
          // development dependency, so that every `*DevDeps` spelling maps to
          // `devDependencies` rather than falling through to peers.
          depTypeTemplate:
            "{{#if (equals depType 'addDeps')}}dependencies{{else if (equals depType 'addPeerDeps')}}peerDependencies{{else}}devDependencies{{/if}}",
        },
        {
          customType: 'regex',
          datasourceTemplate: 'npm',
          managerFilePatterns: ['/\\.?projen.*.(js|cjs|mjs|ts|mts|cts)$/'],
          matchStringsStrategy: 'recursive',
          matchStrings: [
            '(?<depType>deps|devDeps|peerDeps):\\s*\\[[^\\]]*\\]',
            "'(?<depName>@?[\\w-\\/]+)@(?<currentValue>[^']+)'",
          ],
          depTypeTemplate:
            "{{#if (equals depType 'deps')}}dependencies{{else if (equals depType 'devDeps')}}devDependencies{{else}}peerDependencies{{/if}}",
        },
        // Anchored on the `cargo` option, the one key that only ever means a
        // Cargo manifest. A bare `dependencies` key is as likely to be an npm
        // block elsewhere in the projenrc, and would be read as crates.
        ...(cargo
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'crate',
                managerFilePatterns: [
                  '/\\.?projen.*.(js|cjs|mjs|ts|mts|cts)$/',
                ],
                matchStringsStrategy: 'recursive' as const,
                matchStrings: [
                  `\\bcargo'?:\\s*\\{${BRACE_BODY_PATTERN}\\}`,
                  "(?<depType>dependencies|dev-dependencies|build-dependencies)'?:\\s*\\{(?:[^{}]|\\{[^{}]*\\})*\\}",
                  '\\{(?:[^{}]|\\{[^{}]*\\})*\\}',
                  "'?(?<depName>[\\w-]+)'?:\\s*(?:'[^']*'|\\{[^{}]*\\})",
                  "^[^{]*(?:\\{[^{}]*?package:\\s*'(?<packageName>[^']+)')?[\\s\\S]*",
                  "(?:^'?[\\w-]+'?:\\s*|version:\\s*)'(?<currentValue>[^']+)'",
                ],
              },
            ]
          : []),
        // Anchored on the `uv` option, which holds every requirement that
        // synthesis writes into a `pyproject.toml`, in the root and in each
        // subproject. Only a quoted floor or pin counts: a bare name has
        // nothing to raise, and `vitest@5.0.5`, an npm spec, has no operator.
        //
        // The version alone is captured, leaving the operator, extras and
        // marker where they are, so that Renovate raises it as it does an
        // exact pin. A requirement with a ceiling would otherwise end up with
        // a floor above it, and `~=` and `>` read differently once raised.
        // The version ends at the quote or the `;`, with nothing between, and
        // follows the operator directly: pep621 reads `>=2.0.1 ` and `>= 2.0`
        // as they are, and a rule over its values can take neither, so
        // neither manager does. `*` is out for the same reason: a wildcard is
        // no version to Renovate.
        //
        // Names are kept as written; see the branch-topic rule.
        //
        // shortcut: literal requirements only, in the sections pep621 reads,
        // at most four braces deep inside `uv:`. A requirement built from a
        // constant or a spread, a deeper block, and `constraint-dependencies`
        // or `override-dependencies`, which pep621 does not read, are not
        // handled alike by the two managers.
        // shortcut: a requirement on a package named in `tool.uv.sources` or
        // `tool.uv.index` is looked up on PyPI here, as pep621 would not.
        // Write those bare, or without `>=` and `==`, until one needs a floor.
        // shortcut: a vulnerability alert makes pep621 move `uv.lock` alone,
        // while this manager raises the floor in the projenrc, so synthesis
        // leaves the lock stale. Such a pull request needs a hand `uv lock`,
        // or closing.
        // shortcut: the legacy `pkg (>=1.0)` form is read by pep621 and not
        // here. Write the specifier without parentheses.
        ...(uv
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'pypi',
                versioningTemplate: 'pep440',
                managerFilePatterns: [
                  '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
                ],
                matchStringsStrategy: 'recursive' as const,
                matchStrings: [
                  `\\buv'?:\\s*\\{${BRACE_BODY_PATTERN}\\}`,
                  `["'](?<depName>[A-Za-z0-9][\\w.-]*)\\s*(?:\\[[^\\]'"]*\\]\\s*)?(?:==|>=)(?<currentValue>[\\w.+!-]+)["';]`,
                ],
              },
            ]
          : []),
        // The engine version is declared in the projenrc and written into
        // every module manifest from there, so nothing Renovate has a manager
        // for names it. The `v` prefix sits outside the capture group, and
        // `extractVersionTemplate` strips it off the tags, so the replacement
        // leaves the prefix in place.
        //
        // Tags rather than releases, because Dagger publishes its 1.0 betas
        // as tags alone. Plain semver, because the coerced default reads every
        // `1.0.0-beta.N` as `1.0.0` and so never proposes the next beta.
        //
        // Held to the projenrc by the anchored file pattern below, for the
        // reason spelled out under the `packageManager` manager: a pattern
        // that merely contains `projen` reaches the sources of every package
        // in a monorepo named after it, and `engineVersion:` appears in this
        // preset's own tests. A projenrc is the only file that declares one.
        ...(dagger
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'github-tags',
                versioningTemplate: 'semver',
                depNameTemplate: 'dagger/dagger',
                managerFilePatterns: [
                  '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
                ],
                matchStrings: ["engineVersion:\\s*'v(?<currentValue>[^']+)'"],
                extractVersionTemplate: '^v(?<version>.+)$',
              },
            ]
          : []),
        // The CLI a workspace runs in CI, pinned as the `dagger-version` input
        // of the reusable check workflow. The same tags and the same
        // `depName` as the engine above, so both land in one group. Kept as a
        // manager of its own: matching `engineVersion:` in workflows, or
        // `dagger-version:` in a projenrc, is a loosening nothing asks for.
        //
        // A line break is not part of the gap after the colon: the workflow
        // declaring the input puts its description on the next line, and
        // that text quotes a version. The key starts its line, so a comment or
        // a longer key ending in it is left alone; Renovate compiles a match
        // string without the `m` flag, which is why the anchor spells out `\n`.
        ...(dagger
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'github-tags',
                versioningTemplate: 'semver',
                depNameTemplate: 'dagger/dagger',
                managerFilePatterns: ['/^\\.github/workflows/[^/]+\\.ya?ml$/'],
                matchStrings: [
                  `(?:^|\\n)[ \\t]*dagger-version:[ \\t]*['"]?v(?<currentValue>\\d[^\\s'"]*)`,
                ],
                extractVersionTemplate: '^v(?<version>.+)$',
              },
            ]
          : []),
        // Module refs pinned to a GitHub tag. `dagger install` writes a module
        // in a monorepo as `…/hello@v0.3.0`, and Dagger resolves that to the
        // tag `hello/v0.3.0`, so a bare version is read against the subpath's
        // tags. The spelled-out `…/hello@hello/v0.3.0` names its tag prefix
        // itself. Either way the prefix stays out of the captured version, so
        // the replacement keeps it. Dagger falls back to a root tag when a
        // module has none of its own, and Renovate cannot, so a bare version
        // in a repository named in `rootTaggedRepositories` is read against
        // the root tags instead, and its older `<module>/v…` tags never match.
        //
        // The module manifests are read whether or not synthesis writes them:
        // a ref there is the same string as in the projenrc, so both move in
        // one branch and the next synthesis leaves the bump in place.
        // `dagger.toml` is not read, as synthesis always writes it: the refs
        // it derives come with the preset's release, and the next synthesis
        // would put a bump of them back. An override's ref is in the projenrc.
        // A ref has to be a whole quoted string, which keeps out a task's
        // `go install github.com/…@v1.2.3`.
        ...(dagger
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'github-tags',
                versioningTemplate: 'semver',
                managerFilePatterns: [
                  '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
                  '/(^|/)dagger-module\\.toml$/',
                ],
                matchStrings: [
                  `['"]github\\.com/(?<repo>[\\w.-]+/[\\w.-]+)(?:/(?<subdir>[^'"@]+))?@(?<tagDir>[^'"@]+/)?v(?<currentValue>\\d[^'"]*)['"]`,
                ],
                depNameTemplate:
                  'github.com/{{{repo}}}{{#if subdir}}/{{{subdir}}}{{/if}}',
                packageNameTemplate: '{{{repo}}}',
                extractVersionTemplate: `^{{#if tagDir}}{{{tagDir}}}{{else}}{{#if subdir}}${moduleTagPrefix(dagger.rootTaggedRepositories ?? ROOT_TAGGED_DAGGER_REPOSITORIES)}{{/if}}{{/if}}v(?<version>.+)$`,
              },
            ]
          : []),
        // `.python-version` is synthesized from the projenrc, so pyenv's update
        // to the file alone would be put back by the next synthesis. Read with
        // pyenv's depName, datasource and versioning, the declaration moves on
        // the same branch as the file. Held to the projenrc for the reason
        // spelled out under the `packageManager` manager, and because
        // `pythonVersion:` appears in this preset's tests and projen-uv's.
        ...(uv?.pythonVersion
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'docker',
                depNameTemplate: 'python',
                versioningTemplate: 'docker',
                managerFilePatterns: [
                  '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
                ],
                matchStrings: ["pythonVersion:\\s*'(?<currentValue>[^']+)'"],
              },
            ]
          : []),
        // A skill pinned to a commit declares no branch, so only the
        // digest is captured, and Renovate compares it with the tip of the
        // repository's default branch. Synthesis carries a bump into
        // package.json, and the sync after it refreshes skills-lock.json.
        // Held to the projenrc for the reason spelled out under the
        // `packageManager` manager.
        ...(skills
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'git-refs',
                depTypeTemplate: 'skills',
                managerFilePatterns: [
                  '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
                ],
                matchStrings: [
                  `source:\\s*['"](?<depName>[\\w.-]+/[\\w.-]+)['"],\\s*ref:\\s*['"](?<currentDigest>[0-9a-f]{40})['"]`,
                ],
                packageNameTemplate: 'https://github.com/{{{depName}}}',
              },
            ]
          : []),
        // A skill pinned to a release tag. Like the Dagger managers, the `v`
        // stays out of `currentValue` and is put back by the extract
        // template, so the replacement keeps it. The package is the
        // repository itself, not its URL, so rules matching `langri-sha/**`
        // reach it, and a bump is proposed only for a tag newer than the one
        // pinned.
        ...(skills
          ? [
              {
                customType: 'regex' as const,
                datasourceTemplate: 'github-tags',
                versioningTemplate: 'semver',
                depTypeTemplate: 'skills',
                managerFilePatterns: [
                  '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
                ],
                matchStrings: [
                  `source:\\s*['"](?<depName>[\\w.-]+/[\\w.-]+)['"],\\s*ref:\\s*['"]v(?<currentValue>\\d+\\.\\d+\\.\\d+)['"]`,
                ],
                extractVersionTemplate: '^v(?<version>.+)$',
              },
            ]
          : []),
        // The `packageManager` field is declared in a projenrc and only
        // reaches the manifest through synthesis, so the npm manager reading
        // the manifest cannot propose it. Both patterns are held to that one
        // declaration: an unanchored `pnpm@` also matches the tail of
        // `langri-sha/github/actions/pnpm@v0.14.1`, and a file pattern that
        // merely contains `projen` reaches the sources of every package here,
        // so between them Renovate walked a GitHub Action reference through
        // four pnpm releases.
        {
          customType: 'regex',
          datasourceTemplate: 'npm',
          managerFilePatterns: [
            '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
          ],
          matchStrings: [
            'packageManager[\'"]?[,:]\\s*[\'"]pnpm@(?<currentValue>[^\'"]+)[\'"]',
          ],
          depNameTemplate: 'pnpm',
          depTypeTemplate: 'dependencies',
        },
        // Package executions pinned to a version, which no built-in manager
        // reads, in the workflows and the projenrcs that spell them out. The
        // package is whatever the invocation names — forcing `depName` to
        // `pnpm` offered pnpm's version for every other tool — and the version
        // ends at the first space or quote.
        //
        // Anchored to a projenrc for the reason the anchored managers above
        // are: a pattern that merely contains `projen` reaches the sources of
        // every package here, and this preset's own tests exercise this regex
        // against a literal `pnpx name@version`. Renovate rewrote the fixture
        // and left the assertion beside it, failing the suite over a package
        // nothing depends on.
        {
          customType: 'regex',
          datasourceTemplate: 'npm',
          managerFilePatterns: [
            '/^\\.github/workflows/[^/]+\\.ya?ml$/',
            '/(^|/)\\.?projenrc\\.(js|cjs|mjs|ts|mts|cts)$/',
          ],
          matchStrings: [
            '(bun|p?np)x (?<depName>@?[\\w.-]+(?:/[\\w.-]+)?)@(?<currentValue>[^\\s\'"]+)',
          ],
          depTypeTemplate: 'dependencies',
        },
      ],
    }

    this.addTask('renovate', {
      description: 'Run Renovate locally for debugging',
      exec: 'pnpx renovate --platform=local --repository-cache=reset --dry-run=full',
    })

    this.renovate = new Renovate(this, deepMerge(defaults, renovateOptions))
  }

  #configureRuff({ ruff }: ProjectOptions) {
    if (!ruff || this.parent) {
      return
    }

    this.ruff = new Ruff(this, ruff)
  }

  #configureSkills({ skills }: ProjectOptions) {
    if (!skills || this.parent) {
      return
    }

    this.skills = new Skills(this, skills)
    this.#addDefaultDevDeps('skills@1.12.2')
  }

  #configureSWC({ swcrc, typeScriptConfig }: ProjectOptions) {
    if (!swcrc) {
      return
    }

    if (!this.parent) {
      this.#addDefaultDevDeps('@swc/core@1.16.2', '@swc-node/register@1.12.1')
    }

    const defaults: SWCConfigOptions = {
      $schema: 'https://json.schemastore.org/swcrc',
      ...(typeScriptConfig
        ? {
            jsc: {
              parser: {
                syntax: 'typescript',
              },
            },
          }
        : {}),
      env: {
        targets: {
          node: 'current',
        },
      },
    }

    this.swcrc = new SWCConfig(this, deepMerge(defaults, swcrc))
  }

  #configureTy({ ty, uv }: ProjectOptions) {
    if (!ty || this.parent) {
      return
    }

    // ty takes `major.minor` alone, so a pinned patch release is cut back to
    // it and a pinned implementation is left to ty. The schema's type lists
    // only the versions ty knew when it was published; a newer one is ty's
    // to refuse.
    const pythonVersion = uv?.pythonVersion?.match(/^\d+\.\d+/)?.[0] as
      SupportedPythonVersion | undefined

    const defaults: TyOptions = {
      ...(pythonVersion && {
        environment: {
          'python-version': pythonVersion,
        },
      }),
    }

    this.ty = new Ty(this, deepMerge(defaults, ty))
  }

  #configureTypeScript({ parent, typeScriptConfig }: ProjectOptions) {
    if (!typeScriptConfig) {
      return
    }

    const defaults: TypeScriptConfigOptions = parent
      ? {
          config: {
            extends: '@langri-sha/tsconfig/project',
          },
        }
      : {
          config: {
            extends: '@langri-sha/tsconfig/base',
          },
        }

    const merged = deepMerge(defaults, typeScriptConfig)

    // `extends` may be a single configuration or an array of configurations
    // to combine (e.g. `@langri-sha/tsconfig` plus a project-specific
    // override). An explicit override always replaces the default outright
    // regardless of its shape, rather than being concatenated with it like
    // genuinely repeatable arrays (e.g. `exclude`) are elsewhere via
    // `deepMerge`.
    if (typeScriptConfig.config?.extends !== undefined) {
      merged.config = {
        ...merged.config,
        extends: typeScriptConfig.config.extends,
      }
    }

    this.typeScriptConfig = new TypeScriptConfig(this, merged)

    if (!this.parent) {
      this.#addDefaultDevDeps('typescript@6.0.3')
    }

    if (this.name !== '@langri-sha/tsconfig') {
      this.#addDefaultDevDeps('@langri-sha/tsconfig@*')
    }
  }

  /**
   * Set up uv, as a workspace at the root and as a member package below.
   *
   * A package registers itself as a workspace member on the way, which is the
   * pairing that otherwise drifts: a subproject added here and a path forgotten
   * over there.
   */
  #configureUv({ uv }: ProjectOptions) {
    if (!uv) {
      return
    }

    // The option is the union of what either component takes, so each branch
    // has to drop the other's keys.
    const { pythonVersion, sampleCode, ...pyproject } = uv

    if (!this.parent) {
      this.uv = new UvWorkspace(this, { ...pyproject, pythonVersion })

      return
    }

    const workspace =
      this.root instanceof Project && this.root.uv instanceof UvWorkspace
        ? this.root.uv
        : undefined

    this.uv = new UvPackage(this, { ...pyproject, sampleCode })

    workspace?.addMember(
      path.relative(this.root.outdir, this.outdir).split(path.sep).join('/'),
    )
  }

  #configureVitest({ vitest }: ProjectOptions) {
    if (!vitest || this.parent) {
      return
    }

    this.#addDefaultDevDeps('vitest@5.1.2')

    this.package?.setScript('test', 'vitest')
  }

  #configureWorktrunk({ worktrunk }: ProjectOptions) {
    if (!worktrunk || this.parent) {
      return
    }

    // Replaced whole per event, not deep-merged like the other defaults: the
    // three hook forms cannot be merged into one another.
    this.worktrunk = new Worktrunk(this, {
      ...worktrunk,
      config: {
        ...worktrunk.config,
        'pre-start': worktrunk.config?.['pre-start'] ?? this.#defaultPreStart(),
      },
    })
  }

  /**
   * The install commands are the components' own text, so an upgrade that
   * changes one asks every teammate to approve the hook again.
   */
  #defaultPreStart() {
    const install = this.package && {
      [PACKAGE_MANAGER_BINARIES[this.package.packageManager]]:
        this.package.installCommand,
    }
    const cargo = this.cargo && { cargo: this.cargo.installCommand }
    const uv = this.uv && { uv: this.uv.installCommand }

    return pipeline(
      { sync: WORKTRUNK_SYNC_COMMAND },
      { env: WORKTRUNK_ENV_COMMAND, ...install, ...cargo, ...uv },
    )
  }

  /**
   * TypeScript 6 stopped including every installed `@types` package, so each
   * configuration that does not say which to include lists the ones this
   * project or an ancestor declares. Computed at synthesis, since dependencies
   * and configurations are added after construction. An explicit `types` is
   * left alone, because merging would concatenate it.
   */
  #listDeclaredTypes() {
    const declared = new Set<string>()

    const lineage: BaseProject[] = [this]

    while (lineage[0].parent) {
      lineage.unshift(lineage[0].parent)
    }

    for (const project of lineage) {
      for (const { name, type } of project.deps.all) {
        if (type !== DependencyType.OVERRIDE && name.startsWith('@types/')) {
          declared.add(name.slice('@types/'.length))
        }
      }
    }

    if (declared.size === 0) {
      return
    }

    const types = [...declared].sort()

    for (const config of this.components) {
      if (!(config instanceof TypeScriptConfig)) {
        continue
      }

      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const { obj, rawOverrides } = config as any

      if (
        obj?.compilerOptions?.types !== undefined ||
        rawOverrides?.compilerOptions?.types !== undefined
      ) {
        continue
      }

      config.addOverride('compilerOptions.types', types)
    }
  }

  #populateTypeScriptProjectReferencesFromDependencies() {
    if (this.parent || !this.package || !this.typeScriptConfig) {
      return
    }

    const subprojects = this.allSubprojectsKind.filter(
      (project) => project.package && project.typeScriptConfig,
    )

    const root = path.dirname(this.package!.file.absolutePath)

    for (const project of subprojects) {
      const from = path.dirname(project.package!.file.absolutePath)

      if (project.name !== '@langri-sha/tsconfig') {
        this.typeScriptConfig!.addReference(path.relative(root, from))
      }

      for (const dep of project.deps.all) {
        const reference = subprojects.find(({ name }) => name === dep.name)

        if (!reference) {
          continue
        }

        const to = path.dirname(reference.package!.file.absolutePath)

        project.typeScriptConfig!.addReference(path.relative(from, to))
      }
    }
  }

  /**
   * Read from disk on every call, since `require` would keep returning the
   * manifest it first loaded.
   */
  #readInstalledProjenVersion(): string | undefined {
    try {
      return JSON.parse(
        readFileSync(
          path.join(this.outdir, 'node_modules', 'projen', 'package.json'),
          'utf-8',
        ),
      ).version
    } catch (_) {
      return undefined
    }
  }
}

/**
 * The tag prefix of a module in a subdirectory, as a Renovate template: the
 * subdirectory, unless the repository tags its modules at the root.
 */
const moduleTagPrefix = (rootTaggedRepositories: readonly string[]) => {
  for (const repository of rootTaggedRepositories) {
    if (!/^[\w.-]+\/[\w.-]+$/.test(repository)) {
      throw new Error(
        `Cannot read Dagger module tags at the root of "${repository}". Name the repository as owner/name.`,
      )
    }
  }

  if (rootTaggedRepositories.length === 0) {
    return '{{{subdir}}}/'
  }

  const repositories = rootTaggedRepositories
    .map((repository) => `'${repository}'`)
    .join(' ')

  return `{{#unless (includes (toArray ${repositories}) repo)}}{{{subdir}}}/{{/unless}}`
}

const getProjenCommand = ({ package: pkg }: ProjectOptions) =>
  PROJEN_COMMANDS[pkg?.packageManager ?? DEFAULT_PACKAGE_MANAGER]

const getGitIgnoreOptions = ({
  gitIgnoreOptions,
  husky: huskyOptions,
  parent,
  typeScriptConfig: typeScriptConfigOptions,
  withTerraform,
  worktrunk,
}: ProjectOptions): ProjectOptions['gitIgnoreOptions'] =>
  parent
    ? gitIgnoreOptions
    : {
        ignorePatterns: [
          ...`
    .*
    !.babelrc
    !.dockerignore
    !.editorconfig
    ${worktrunk ? '!.env.example' : ''}
    !.gitattributes
    !.gitignore
    !.gitkeep
    !.npmignore
    !.openssl
    !.prettierignore
    ${withTerraform ? '!.terraform.lock.hcl' : ''}
    ${withTerraform ? '*.tfstate' : ''}
    ${withTerraform ? '*.tfstate.*' : ''}
    ${withTerraform ? '*.tfvars' : ''}
    ${withTerraform ? '*.auto.tfvars' : ''}
    *.db
    *.log
    ${typeScriptConfigOptions ? '*.tsbuildinfo' : ''}

    !.github/
    ${huskyOptions ? '!.husky/' : ''}
    !.projen/
    dist/
    node_modules/
    `
            .split('\n')
            .map((pattern) => pattern.trim())
            .filter((pattern) => pattern.length > 0),
          ...(gitIgnoreOptions?.ignorePatterns ?? []),
        ],
      }

const deepMerge = R.mergeDeepWith(
  R.cond([
    // When both arguments are strings, use the right string.
    [R.allPass([R.is(String), R.is(String)]), R.nthArg(1)],
    // Same for booleans, which cannot be concatenated at all.
    [R.allPass([R.is(Boolean), R.is(Boolean)]), R.nthArg(1)],
    // And for numbers.
    [R.allPass([R.is(Number), R.is(Number)]), R.nthArg(1)],
    // Otherwise, concatenate.
    [R.T, R.concat],
  ]),
)
