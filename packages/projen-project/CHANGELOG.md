# Change Log - @langri-sha/projen-project

<!-- This log was last generated on Sat, 26 Dec 2026 20:05:56 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.58.1

Sat, 26 Dec 2026 20:05:56 GMT

### Patches

- Update langri-sha Dagger modules to v2.9.1
- Bump projen-dagger to v0.5.6
- Bump projen-skills to v0.3.10

## 0.58.0

Sat, 26 Dec 2026 08:01:09 GMT

### Minor changes

- Run the derived ESLint and Prettier Dagger modules on node:26-slim. The next synth rewrites their baseImageAddress; overrides are kept. Node 26 ships no corepack, so dagger.lock needs the eslint module at v0.3.0 and prettier at v0.2.0 or later. Run `dagger lock update` if your lock pins older ones. (filip.dupanovic@gmail.com)
- Bump projen-babel-config to v0.5.26
- Bump projen-beachball to v0.5.19
- Bump projen-cargo to v0.3.4
- Bump projen-changesets to v0.1.6
- Bump projen-claude to v0.2.3
- Bump projen-codeowners to v0.5.19
- Bump projen-dagger to v0.5.5
- Bump projen-editorconfig to v0.6.19
- Bump projen-eslint to v0.3.27
- Bump projen-github-templates to v0.2.3
- Bump projen-husky to v0.3.31
- Bump projen-jest-config to v0.4.27
- Bump projen-license to v0.3.22
- Bump projen-lint-staged to v0.3.28
- Bump projen-lint-synthesized to v0.5.27
- Bump projen-pnpm-workspace to v0.6.3
- Bump projen-prettier to v0.4.26
- Bump projen-readme to v0.1.20
- Bump projen-renovate to v0.7.0
- Bump projen-ruff to v0.4.0
- Bump projen-skills to v0.3.9
- Bump projen-swcrc to v0.2.3
- Bump projen-ty to v0.2.3
- Bump projen-typescript-config to v0.5.29
- Bump projen-uv to v0.3.3
- Bump projen-worktrunk to v0.1.11

### Patches

- Update langri-sha Dagger modules to v2.6.0
- Update dependency @changesets/cli to v3.2.0
- Update dependency skills to v1.11.0
- Update dependency skills to v1.12.1
- Update dependency skills to v1.12.2
- Update dependency eslint to v10.17.0
- Update dependency tsx to v4.23.16
- Update dependencies
- Update dependency @babel/core to v8.1.7
- Update dependency @babel/core to v8.1.8
- Fix the Renovate manager for minNodeVersion, which never proposed an update: it read the version as a >= range, which every newer release already satisfied. It now proposes each new LTS major, reading projenrc files only. (filip.dupanovic@gmail.com)
- Hold Renovate's minor and patch updates of minNodeVersion for approval on the Dependency Dashboard, on a branch of their own, so a point release opens no pull request. A new major still arrives on one branch with Docker images and annotated version pins. (filip.dupanovic@gmail.com)
- Update dependency lint-staged to v17.7.1
- Update langri-sha Dagger modules to v2.8.1
- Update dependency ramda to v0.33.0
- Update dependency @babel/core to v8.1.9

## 0.57.1

Wed, 09 Dec 2026 19:27:40 GMT

### Patches

- Update dependency lint-staged to v17.7.0
- Bump projen-lint-staged to v0.3.27
- Bump projen-skills to v0.3.8

## 0.57.0

Tue, 08 Dec 2026 07:58:33 GMT

### Minor changes

- Exclude skills-lock.json from the package and from Beachball when skills are set

## 0.56.0

Tue, 08 Dec 2026 03:32:17 GMT

### Minor changes

- Ignore the files that components generate in Beachball and .npmignore
- Bump projen-babel-config to v0.5.25
- Bump projen-dagger to v0.5.4
- Bump projen-eslint to v0.3.26
- Bump projen-husky to v0.3.30
- Bump projen-jest-config to v0.4.26
- Bump projen-lint-staged to v0.3.26
- Bump projen-prettier to v0.4.25
- Bump projen-skills to v0.3.7
- Bump projen-typescript-config to v0.5.28

### Patches

- Update dependency @changesets/cli to v3.1.0
- Update dependency skills to v1.9.1
- Update dependency skills to v1.10.0
- Update dependency vitest to v5.1.2
- Update dependency eslint to v10.16.0
- Update dependency @babel/core to v8.1.4
- Update dependency @babel/core to v8.1.5
- Update langri-sha Dagger modules to v2.5.0
- Update dependency lint-staged to v17.6.3
- Update dependency skills to v1.10.1

## 0.55.0

Sat, 28 Nov 2026 04:33:32 GMT

### Minor changes

- Refuse to overwrite a dagger.toml that projen does not write
- Derive dagger.toml from the options a project enables, with dagger.workspace as overrides. A project that already passes dagger.workspace gains the derived modules (eslint, prettier, ci, actionlint and the rest) merged into its file, so drop the ones it lacks with null
- Derive the actionlint Dagger module for a project with GitHub workflows
- Bump projen-babel-config to v0.5.24
- Bump projen-cargo to v0.3.3
- Bump projen-dagger to v0.5.3
- Bump projen-eslint to v0.3.25
- Bump projen-lint-staged to v0.3.25
- Bump projen-pnpm-workspace to v0.6.2
- Bump projen-readme to v0.1.19
- Bump projen-renovate to v0.6.0
- Bump projen-ruff to v0.3.0
- Bump projen-skills to v0.3.6

### Patches

- Update dependency skills to v1.8.0
- Update dependency @babel/core to v8.1.2
- Update dependency eslint to v10.15.0
- Update dependency lint-staged to v17.6.2
- Stop Renovate reading the synthesized dagger.toml, whose derived refs come with the preset
- Update dependency skills to v1.8.1
- Update dependency lint-staged to v17.6.1
- Update dependency @babel/core to v8.1.3
- Update dependency vitest to v5.1.1
- Update dependency skills to v1.9.0

## 0.54.0

Wed, 11 Nov 2026 17:04:49 GMT

### Minor changes

- Run every projenrc with Node 22.18+, CommonJS and package-less ones too. Set projenrcTsx if it uses enums, extensionless imports or `.js` imports of `.ts` files.
- Run the projenrc of an ESM package with Node 22.18+ instead of tsx. Set projenrcTsx if it needs tsx (enums, `.js` imports of `.ts` files), declare tsx if your tasks run it, and regenerate pnpm-lock.yaml from a clean checkout to drop tsx and esbuild.

### Patches

- Update dependency vitest to v5.1.0

## 0.53.0

Wed, 11 Nov 2026 08:00:16 GMT

### Minor changes

- Add a nodePackage option that makes new projects ESM packages run by Node

## 0.52.1

Tue, 10 Nov 2026 18:53:45 GMT

### Patches

- Bump projen-cargo to v0.3.2
- Bump projen-changesets to v0.1.5
- Bump projen-claude to v0.2.2
- Bump projen-dagger to v0.5.2
- Bump projen-pnpm-workspace to v0.6.1
- Bump projen-renovate to v0.5.2
- Bump projen-ruff to v0.2.2
- Bump projen-swcrc to v0.2.2
- Bump projen-ty to v0.2.2
- Bump projen-uv to v0.3.2

## 0.52.0

Mon, 09 Nov 2026 08:29:08 GMT

### Minor changes

- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)
- Exempt generated root dotfiles from change files (filip.dupanovic@gmail.com)
- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)
- Bump projen-babel-config to v0.5.23
- Bump projen-beachball to v0.5.18
- Bump projen-cargo to v0.3.1
- Bump projen-changesets to v0.1.4
- Bump projen-claude to v0.2.1
- Bump projen-codeowners to v0.5.18
- Bump projen-dagger to v0.5.1
- Bump projen-editorconfig to v0.6.18
- Bump projen-eslint to v0.3.24
- Bump projen-github-templates to v0.2.2
- Bump projen-husky to v0.3.29
- Bump projen-jest-config to v0.4.25
- Bump projen-license to v0.3.21
- Bump projen-lint-staged to v0.3.24
- Bump projen-lint-synthesized to v0.5.26
- Bump projen-pnpm-workspace to v0.6.0
- Bump projen-prettier to v0.4.24
- Bump projen-readme to v0.1.18
- Bump projen-renovate to v0.5.1
- Bump projen-ruff to v0.2.1
- Bump projen-skills to v0.3.5
- Bump projen-swcrc to v0.2.1
- Bump projen-ty to v0.2.1
- Bump projen-typescript-config to v0.5.27
- Bump projen-uv to v0.3.1
- Bump projen-worktrunk to v0.1.10

## 0.51.0

Fri, 06 Nov 2026 23:37:31 GMT

### Minor changes

- Default to @langri-sha/eslint-config 0.13.0. The next synth brings new type-only import lint errors, all fixed by `eslint --fix`. Require TypeScript 6 as a peer. (filip.dupanovic@gmail.com)
- Bump projen-skills to v0.3.4

### Patches

- Update dependency skills to v1.7.6

## 0.50.0

Thu, 05 Nov 2026 22:44:39 GMT

### Minor changes

- Default to TypeScript 6.0.3. (filip.dupanovic@gmail.com)
- List the declared @types packages in TypeScript configs. (filip.dupanovic@gmail.com)
- Bump projen-babel-config to v0.5.22
- Bump projen-skills to v0.3.3

### Patches

- Update dependency @babel/core to v8.1.0
- Update dependency skills to v1.7.5
- Accept TypeScript 6 as a peer. (filip.dupanovic@gmail.com)
- Update dependency semver to v7.8.6

## 0.49.2

Thu, 05 Nov 2026 18:56:50 GMT

### Patches

- Keep the package options in the sample projenrc. (filip.dupanovic@gmail.com)

## 0.49.1

Thu, 05 Nov 2026 10:40:41 GMT

### Patches

- Pass the project name in the sample projenrc, so it type-checks and runs. (filip.dupanovic@gmail.com)

## 0.49.0

Thu, 05 Nov 2026 08:01:57 GMT

### Minor changes

- Publish a jsii assembly, which omits the package option, addSubproject, and the gitattributes, package and projenrc members. Make the options readonly and spell out the base project options. (filip.dupanovic@gmail.com)

## 0.48.3

Wed, 04 Nov 2026 01:55:45 GMT

### Patches

- Update dependency eslint to v10.14.0
- Bump projen-cargo to v0.3.0
- Bump projen-dagger to v0.5.0
- Bump projen-eslint to v0.3.23
- Bump projen-github-templates to v0.2.1
- Bump projen-skills to v0.3.2
- Bump projen-uv to v0.3.0
- Bump projen-worktrunk to v0.1.9

## 0.48.2

Sun, 01 Nov 2026 19:06:54 GMT

### Patches

- Update dependency @babel/core to v8.0.9
- Bump projen-babel-config to v0.5.21
- Bump projen-beachball to v0.5.17
- Bump projen-cargo to v0.2.5
- Bump projen-changesets to v0.1.3
- Bump projen-claude to v0.2.0
- Bump projen-codeowners to v0.5.17
- Bump projen-dagger to v0.4.2
- Bump projen-editorconfig to v0.6.17
- Bump projen-eslint to v0.3.22
- Bump projen-husky to v0.3.28
- Bump projen-jest-config to v0.4.24
- Bump projen-license to v0.3.20
- Bump projen-lint-staged to v0.3.23
- Bump projen-lint-synthesized to v0.5.25
- Bump projen-pnpm-workspace to v0.5.0
- Bump projen-prettier to v0.4.23
- Bump projen-renovate to v0.5.0
- Bump projen-ruff to v0.2.0
- Bump projen-skills to v0.3.1
- Bump projen-swcrc to v0.2.0
- Bump projen-ty to v0.2.0
- Bump projen-typescript-config to v0.5.26
- Bump projen-uv to v0.2.6

## 0.48.1

Sun, 01 Nov 2026 02:28:27 GMT

### Patches

- Update dependency @langri-sha/eslint-config to v0.12.0
- Bump projen-changesets to v0.1.2

## 0.48.0

Sun, 01 Nov 2026 01:14:55 GMT

### Minor changes

- Add a jsii option that prepares a package to compile with jsii (filip.dupanovic@gmail.com)
- Bump projen-readme to v0.1.17

## 0.47.1

Sun, 01 Nov 2026 01:00:47 GMT

### Patches

- Update langri-sha projen toolchain
- Bump projen-cargo to v0.2.4
- Bump projen-changesets to v0.1.1
- Bump projen-claude to v0.1.1
- Bump projen-dagger to v0.4.1
- Bump projen-pnpm-workspace to v0.4.21
- Bump projen-renovate to v0.4.31
- Bump projen-ruff to v0.1.6
- Bump projen-swcrc to v0.1.32
- Bump projen-ty to v0.1.6
- Bump projen-uv to v0.2.5

## 0.47.0

Sat, 31 Oct 2026 22:03:31 GMT

### Minor changes

- Have Renovate raise Python floors and pins declared in the projenrc (filip.dupanovic@gmail.com)

## 0.46.0

Sat, 31 Oct 2026 16:10:34 GMT

### Minor changes

- Supply Vitest to projects that test with it (filip.dupanovic@gmail.com)

### Patches

- Ignore test files in tarballs of projects that use Vitest (filip.dupanovic@gmail.com)
- Describe what the vitest option does for npmignore (filip.dupanovic@gmail.com)

## 0.45.0

Thu, 29 Oct 2026 23:01:56 GMT

### Minor changes

- Supply @langri-sha/eslint-config to projects that use ESLint (filip.dupanovic@gmail.com)
- Supply @langri-sha/babel-preset to projects that use Babel (filip.dupanovic@gmail.com)
- Supply @langri-sha/prettier to projects that use Prettier (filip.dupanovic@gmail.com)
- Supply @langri-sha/lint-staged to projects that use lint-staged (filip.dupanovic@gmail.com)

## 0.44.2

Thu, 29 Oct 2026 18:58:08 GMT

### Patches

- Write a shorthand repository as the full git URL npm pkg fix produces (filip.dupanovic@gmail.com)

## 0.44.1

Thu, 29 Oct 2026 17:40:58 GMT

### Patches

- Bump projen-pnpm-workspace to v0.4.20

## 0.44.0

Thu, 29 Oct 2026 17:17:09 GMT

### Minor changes

- Propose a Renovate bump for a skill pinned to a release tag (filip.dupanovic@gmail.com)
- Bump projen-skills to v0.3.0

## 0.43.0

Thu, 29 Oct 2026 12:22:30 GMT

### Minor changes

- Add a changesets option (filip.dupanovic@gmail.com)

## 0.42.4

Tue, 27 Oct 2026 18:24:05 GMT

### Patches

- Bump projen-skills to v0.2.0

## 0.42.3

Tue, 27 Oct 2026 18:13:52 GMT

### Patches

- Read crates only from the cargo option in the projenrc (filip.dupanovic@gmail.com)

## 0.42.2

Tue, 27 Oct 2026 17:36:03 GMT

### Patches

- Bump projen-pnpm-workspace to v0.4.19

## 0.42.1

Tue, 27 Oct 2026 17:10:31 GMT

### Patches

- Update dependency @babel/core to v8.0.9
- Bump projen-babel-config to v0.5.20
- Bump projen-dagger to v0.4.0
- Bump projen-eslint to v0.3.21
- Bump projen-jest-config to v0.4.23
- Bump projen-lint-staged to v0.3.22
- Bump projen-lint-synthesized to v0.5.24
- Bump projen-prettier to v0.4.22

## 0.42.0

Sun, 25 Oct 2026 07:43:54 GMT

### Minor changes

- Ship house-default GitHub issue forms and pull request template files (filip.dupanovic@gmail.com)
- Add a githubTemplates option for house-default issue forms and a pull request template (filip.dupanovic@gmail.com)
- Depend on projen-github-templates (filip.dupanovic@gmail.com)
- Bump projen-github-templates to v0.2.0

### Patches

- Update dependency skills to v1.7.4

## 0.41.0

Thu, 22 Oct 2026 22:58:36 GMT

### Minor changes

- Add a claude option for the Claude Code settings (filip.dupanovic@gmail.com)

## 0.40.1

Thu, 22 Oct 2026 22:49:08 GMT

### Patches

- Update dependency eslint to v10.13.0
- Bump projen-cargo to v0.2.3
- Bump projen-lint-synthesized to v0.5.23
- Bump projen-pnpm-workspace to v0.4.18
- Bump projen-renovate to v0.4.30
- Bump projen-ruff to v0.1.5
- Bump projen-swcrc to v0.1.31
- Bump projen-ty to v0.1.5
- Bump projen-uv to v0.2.4

## 0.40.0

Tue, 20 Oct 2026 07:26:45 GMT

### Minor changes

- Group the langri-sha/dagger modules into one Renovate upgrade (filip.dupanovic@gmail.com)
- Bump projen-cargo to v0.2.2
- Bump projen-pnpm-workspace to v0.4.17
- Bump projen-renovate to v0.4.29
- Bump projen-ruff to v0.1.4
- Bump projen-swcrc to v0.1.30
- Bump projen-ty to v0.1.4
- Bump projen-uv to v0.2.3

## 0.39.0

Sat, 17 Oct 2026 19:15:20 GMT

### Minor changes

- Read root-tagged Dagger modules against their root tags (filip.dupanovic@gmail.com)
- Bump projen-lint-synthesized to v0.5.22

## 0.38.2

Tue, 13 Oct 2026 20:46:26 GMT

### Patches

- Track the Dagger version pinned in workflows (filip.dupanovic@gmail.com)
- Bump projen-dagger to v0.3.6
- Bump projen-husky to v0.3.27
- Bump projen-skills to v0.1.3
- Bump projen-typescript-config to v0.5.25

## 0.38.1

Tue, 13 Oct 2026 01:08:30 GMT

### Patches

- Synthesize again when installing dependencies moves projen, as when a preset upgrade supplies a new version, so a single synthesis leaves files that the next one keeps. (filip.dupanovic@gmail.com)
- Bump projen-dagger to v0.3.5
- Bump projen-ruff to v0.1.3
- Bump projen-ty to v0.1.3
- Bump projen-uv to v0.2.2
- Bump projen-worktrunk to v0.1.8

## 0.38.0

Sun, 11 Oct 2026 10:59:34 GMT

### Minor changes

- Upgrade the default projen from 0.86.5 to 0.104.1. Synthesis updates task scripts and manifest versions, and adds generated-file attributes for native pnpm workspaces. Explicit consumer projen declarations remain supported across >=0.86.0 \<1.0.0. (filip.dupanovic@gmail.com)

### Patches

- Remove the implicit pnpm-workspace.yaml unignore rule from subprojects without workspace settings or a build-script allowlist. Explicit workspace components remain trackable. (filip.dupanovic@gmail.com)

## 0.37.0

Sun, 11 Oct 2026 09:09:48 GMT

### Minor changes

- Add Project.presetPackages for projects that exempt the preset from pnpm's minimum release age (filip.dupanovic@gmail.com)

### Patches

- Keep the package manager projen defaults to out of generated manifests, so a newer projen doesn't write its own pnpm version or devEngines into them (filip.dupanovic@gmail.com)

## 0.36.0

Sun, 11 Oct 2026 02:44:24 GMT

### Minor changes

- Supply Projen as a development dependency to packages that peer it, and fail synthesis when the peer range excludes the version supplied (filip.dupanovic@gmail.com)
- Bump projen-babel-config to v0.5.19
- Bump projen-beachball to v0.5.16
- Bump projen-cargo to v0.2.1
- Bump projen-codeowners to v0.5.16
- Bump projen-dagger to v0.3.4
- Bump projen-editorconfig to v0.6.16
- Bump projen-eslint to v0.3.20
- Bump projen-husky to v0.3.26
- Bump projen-jest-config to v0.4.22
- Bump projen-license to v0.3.19
- Bump projen-lint-staged to v0.3.21
- Bump projen-lint-synthesized to v0.5.21
- Bump projen-pnpm-workspace to v0.4.16
- Bump projen-prettier to v0.4.21
- Bump projen-readme to v0.1.16
- Bump projen-renovate to v0.4.28
- Bump projen-ruff to v0.1.2
- Bump projen-skills to v0.1.2
- Bump projen-swcrc to v0.1.29
- Bump projen-ty to v0.1.2
- Bump projen-typescript-config to v0.5.24
- Bump projen-uv to v0.2.1
- Bump projen-worktrunk to v0.1.7

### Patches

- Update dependency @babel/core to v8.0.7
- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.35.0

Sat, 10 Oct 2026 15:22:36 GMT

### Minor changes

- Add a skills option that declares agent skills and has Renovate bump their commit pins (filip.dupanovic@gmail.com)
- Bump projen-jest-config to v0.4.21
- Bump projen-lint-synthesized to v0.5.20
- Bump projen-swcrc to v0.1.28

## 0.34.0

Sat, 10 Oct 2026 05:05:17 GMT

### Minor changes

- Supply a default Worktrunk `pre-start` hook that syncs the default branch, seeds `.env` files and installs dependencies (filip.dupanovic@gmail.com)
- Fetch Cargo and sync uv dependencies in the default Worktrunk `pre-start` hook (filip.dupanovic@gmail.com)
- Bump projen-babel-config to v0.5.18
- Bump projen-beachball to v0.5.15
- Bump projen-cargo to v0.2.0
- Bump projen-codeowners to v0.5.15
- Bump projen-dagger to v0.3.3
- Bump projen-editorconfig to v0.6.15
- Bump projen-eslint to v0.3.19
- Bump projen-husky to v0.3.25
- Bump projen-jest-config to v0.4.20
- Bump projen-license to v0.3.18
- Bump projen-lint-staged to v0.3.20
- Bump projen-lint-synthesized to v0.5.19
- Bump projen-pnpm-workspace to v0.4.15
- Bump projen-prettier to v0.4.20
- Bump projen-readme to v0.1.15
- Bump projen-renovate to v0.4.27
- Bump projen-ruff to v0.1.1
- Bump projen-swcrc to v0.1.27
- Bump projen-ty to v0.1.1
- Bump projen-typescript-config to v0.5.23
- Bump projen-uv to v0.2.0
- Bump projen-worktrunk to v0.1.6

### Patches

- Depend on the component packages by their unscoped names (filip.dupanovic@gmail.com)

## 0.33.0

Fri, 09 Oct 2026 12:57:46 GMT

### Minor changes

- Configure ty with the `ty` option (filip.dupanovic@gmail.com)
- Configure Ruff with the `ruff` option (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.17
- Bump @langri-sha/projen-beachball to v0.5.14
- Bump @langri-sha/projen-cargo to v0.1.9
- Bump @langri-sha/projen-codeowners to v0.5.14
- Bump @langri-sha/projen-dagger to v0.3.2
- Bump @langri-sha/projen-editorconfig to v0.6.14
- Bump @langri-sha/projen-eslint to v0.3.18
- Bump @langri-sha/projen-husky to v0.3.24
- Bump @langri-sha/projen-jest-config to v0.4.19
- Bump @langri-sha/projen-license to v0.3.17
- Bump @langri-sha/projen-lint-staged to v0.3.19
- Bump @langri-sha/projen-lint-synthesized to v0.5.18
- Bump @langri-sha/projen-pnpm-workspace to v0.4.14
- Bump @langri-sha/projen-prettier to v0.4.19
- Bump @langri-sha/projen-readme to v0.1.14
- Bump @langri-sha/projen-renovate to v0.4.26
- Bump @langri-sha/projen-ruff to v0.1.0
- Bump @langri-sha/projen-swcrc to v0.1.26
- Bump @langri-sha/projen-ty to v0.1.0
- Bump @langri-sha/projen-typescript-config to v0.5.22
- Bump @langri-sha/projen-uv to v0.1.6
- Bump @langri-sha/projen-worktrunk to v0.1.5

### Patches

- Track uv's pythonVersion in the projenrc (filip.dupanovic@gmail.com)
- Let a project override a default number (filip.dupanovic@gmail.com)
- Indent Python with four spaces in uv workspaces (filip.dupanovic@gmail.com)
- Write the EditorConfig defaults first, so a project's sections and values override them (filip.dupanovic@gmail.com)
- Default ty's python-version to uv's pythonVersion (filip.dupanovic@gmail.com)
- Update langri-sha projen toolchain
- Run Ruff on staged Python files with `ruff` and `lintStaged` set (filip.dupanovic@gmail.com)

## 0.32.1

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Give the package a plain-text description (filip.dupanovic@gmail.com)
- Fix unresolved reference links in the README (filip.dupanovic@gmail.com)
- Update dependency eslint to v10.12.0
- Dedupe pnpm lockfiles after Renovate updates (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.16
- Bump @langri-sha/projen-beachball to v0.5.13
- Bump @langri-sha/projen-cargo to v0.1.8
- Bump @langri-sha/projen-codeowners to v0.5.13
- Bump @langri-sha/projen-dagger to v0.3.1
- Bump @langri-sha/projen-editorconfig to v0.6.13
- Bump @langri-sha/projen-eslint to v0.3.17
- Bump @langri-sha/projen-husky to v0.3.23
- Bump @langri-sha/projen-jest-config to v0.4.18
- Bump @langri-sha/projen-license to v0.3.16
- Bump @langri-sha/projen-lint-staged to v0.3.18
- Bump @langri-sha/projen-lint-synthesized to v0.5.17
- Bump @langri-sha/projen-pnpm-workspace to v0.4.13
- Bump @langri-sha/projen-prettier to v0.4.18
- Bump @langri-sha/projen-readme to v0.1.13
- Bump @langri-sha/projen-renovate to v0.4.25
- Bump @langri-sha/projen-swcrc to v0.1.25
- Bump @langri-sha/projen-typescript-config to v0.5.21
- Bump @langri-sha/projen-uv to v0.1.5
- Bump @langri-sha/projen-worktrunk to v0.1.4

## 0.32.0

Sun, 04 Oct 2026 19:23:27 GMT

### Minor changes

- Configure Dagger 1.0 modules and workspaces through the dagger option (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.15
- Bump @langri-sha/projen-beachball to v0.5.12
- Bump @langri-sha/projen-cargo to v0.1.7
- Bump @langri-sha/projen-codeowners to v0.5.12
- Bump @langri-sha/projen-dagger to v0.3.0
- Bump @langri-sha/projen-editorconfig to v0.6.12
- Bump @langri-sha/projen-eslint to v0.3.16
- Bump @langri-sha/projen-husky to v0.3.22
- Bump @langri-sha/projen-jest-config to v0.4.17
- Bump @langri-sha/projen-license to v0.3.15
- Bump @langri-sha/projen-lint-staged to v0.3.17
- Bump @langri-sha/projen-lint-synthesized to v0.5.16
- Bump @langri-sha/projen-pnpm-workspace to v0.4.12
- Bump @langri-sha/projen-prettier to v0.4.17
- Bump @langri-sha/projen-readme to v0.1.12
- Bump @langri-sha/projen-renovate to v0.4.24
- Bump @langri-sha/projen-swcrc to v0.1.24
- Bump @langri-sha/projen-typescript-config to v0.5.20
- Bump @langri-sha/projen-uv to v0.1.4
- Bump @langri-sha/projen-worktrunk to v0.1.3

### Patches

- Track Dagger module refs pinned to GitHub tags (filip.dupanovic@gmail.com)
- Update langri-sha projen toolchain
- Track Dagger engine prereleases from tags with semver versioning (filip.dupanovic@gmail.com)

## 0.31.3

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update langri-sha projen toolchain
- Update dependency @langri-sha/tsconfig to v1.1.0
- Bump @langri-sha/projen-babel to v0.5.14
- Bump @langri-sha/projen-beachball to v0.5.11
- Bump @langri-sha/projen-cargo to v0.1.6
- Bump @langri-sha/projen-codeowners to v0.5.11
- Bump @langri-sha/projen-dagger to v0.2.4
- Bump @langri-sha/projen-editorconfig to v0.6.11
- Bump @langri-sha/projen-eslint to v0.3.15
- Bump @langri-sha/projen-husky to v0.3.21
- Bump @langri-sha/projen-jest-config to v0.4.16
- Bump @langri-sha/projen-license to v0.3.14
- Bump @langri-sha/projen-lint-staged to v0.3.16
- Bump @langri-sha/projen-lint-synthesized to v0.5.15
- Bump @langri-sha/projen-pnpm-workspace to v0.4.11
- Bump @langri-sha/projen-prettier to v0.4.16
- Bump @langri-sha/projen-readme to v0.1.11
- Bump @langri-sha/projen-renovate to v0.4.23
- Bump @langri-sha/projen-swcrc to v0.1.23
- Bump @langri-sha/projen-typescript-config to v0.5.19
- Bump @langri-sha/projen-uv to v0.1.3
- Bump @langri-sha/projen-worktrunk to v0.1.2

## 0.31.2

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency lint-staged to v17.6.0
- Supply prettier 3.9.9, tsx 4.23.15 and @swc/core 1.16.2 (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.13
- Bump @langri-sha/projen-cargo to v0.1.5
- Bump @langri-sha/projen-dagger to v0.2.3
- Bump @langri-sha/projen-eslint to v0.3.14
- Bump @langri-sha/projen-husky to v0.3.20
- Bump @langri-sha/projen-jest-config to v0.4.15
- Bump @langri-sha/projen-lint-staged to v0.3.15
- Bump @langri-sha/projen-lint-synthesized to v0.5.14
- Bump @langri-sha/projen-pnpm-workspace to v0.4.10
- Bump @langri-sha/projen-prettier to v0.4.15
- Bump @langri-sha/projen-renovate to v0.4.22
- Bump @langri-sha/projen-swcrc to v0.1.22
- Bump @langri-sha/projen-typescript-config to v0.5.18
- Bump @langri-sha/projen-uv to v0.1.2
- Bump @langri-sha/projen-worktrunk to v0.1.1

## 0.31.1

Fri, 25 Sep 2026 19:50:27 GMT

### Patches

- Bump @langri-sha/projen-cargo to v0.1.4
- Bump @langri-sha/projen-dagger to v0.2.2
- Bump @langri-sha/projen-pnpm-workspace to v0.4.9
- Bump @langri-sha/projen-renovate to v0.4.21
- Bump @langri-sha/projen-swcrc to v0.1.21
- Bump @langri-sha/projen-uv to v0.1.1

## 0.31.0

Wed, 23 Sep 2026 08:13:02 GMT

### Minor changes

- Supply tsx to every root project, since the projenrc runs with it (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-husky to v0.3.19
- Bump @langri-sha/projen-lint-synthesized to v0.5.13
- Bump @langri-sha/projen-prettier to v0.4.14
- Bump @langri-sha/projen-typescript-config to v0.5.17

### Patches

- Update jest monorepo to v30.5.2
- Update dependency eslint to v10.11.0
- Update babel monorepo to v8.0.6
- Update dependency prettier to v3.9.8 (filip.dupanovic@gmail.com)

## 0.30.0

Mon, 21 Sep 2026 10:53:40 GMT

### Minor changes

- Add a uv option, synthesizing a uv workspace and its packages (filip.dupanovic@gmail.com)
- Configure Worktrunk with the `worktrunk` option (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.12
- Bump @langri-sha/projen-beachball to v0.5.10
- Bump @langri-sha/projen-cargo to v0.1.3
- Bump @langri-sha/projen-codeowners to v0.5.10
- Bump @langri-sha/projen-dagger to v0.2.1
- Bump @langri-sha/projen-editorconfig to v0.6.10
- Bump @langri-sha/projen-eslint to v0.3.13
- Bump @langri-sha/projen-husky to v0.3.18
- Bump @langri-sha/projen-jest-config to v0.4.14
- Bump @langri-sha/projen-license to v0.3.13
- Bump @langri-sha/projen-lint-staged to v0.3.14
- Bump @langri-sha/projen-lint-synthesized to v0.5.12
- Bump @langri-sha/projen-pnpm-workspace to v0.4.8
- Bump @langri-sha/projen-prettier to v0.4.13
- Bump @langri-sha/projen-readme to v0.1.10
- Bump @langri-sha/projen-renovate to v0.4.20
- Bump @langri-sha/projen-swcrc to v0.1.20
- Bump @langri-sha/projen-typescript-config to v0.5.16
- Bump @langri-sha/projen-uv to v0.1.0
- Bump @langri-sha/projen-worktrunk to v0.1.0
- Bump @langri-sha/vitest to v0.2.0

### Patches

- Update dependency jest to v30.5.1
- Anchor the pinned-execution Renovate manager to projenrcs (filip.dupanovic@gmail.com)
- Install Babel only when its configuration is enabled (filip.dupanovic@gmail.com)
- Install ESLint only when its configuration is enabled (filip.dupanovic@gmail.com)
- Install Jest only when its configuration is enabled (filip.dupanovic@gmail.com)
- Install lint-staged only when its configuration is enabled (filip.dupanovic@gmail.com)
- Install Prettier only when its configuration is enabled (filip.dupanovic@gmail.com)
- Stop requiring consumers to install TypeScript (filip.dupanovic@gmail.com)
- Update dependency beachball to v2.66.0
- Leave tools declared as runtime dependencies out of devDependencies (filip.dupanovic@gmail.com)

## 0.29.0

Thu, 10 Sep 2026 07:59:13 GMT

### Minor changes

- Configure Dagger modules through the dagger option (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.11
- Bump @langri-sha/projen-cargo to v0.1.2
- Bump @langri-sha/projen-dagger to v0.2.0
- Bump @langri-sha/projen-eslint to v0.3.12
- Bump @langri-sha/projen-jest-config to v0.4.13
- Bump @langri-sha/projen-lint-staged to v0.3.13
- Bump @langri-sha/projen-pnpm-workspace to v0.4.7
- Bump @langri-sha/projen-prettier to v0.4.12
- Bump @langri-sha/projen-renovate to v0.4.19
- Bump @langri-sha/projen-swcrc to v0.1.19

### Patches

- Hold the pnpm and package execution custom managers to their intended scope (filip.dupanovic@gmail.com)
- Update dependency tsx to v4.23.13

## 0.28.0

Mon, 31 Aug 2026 21:36:20 GMT

### Minor changes

- Decline the @parcel/watcher build so pnpm installs do not fail (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-cargo to v0.1.1
- Bump @langri-sha/projen-pnpm-workspace to v0.4.6
- Bump @langri-sha/projen-renovate to v0.4.18
- Bump @langri-sha/projen-swcrc to v0.1.18

### Patches

- Update dependency beachball to v2.65.6

## 0.27.0

Fri, 14 Aug 2026 21:44:42 GMT

### Minor changes

- Add a cargo option, synthesizing a Cargo workspace and its crates (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.10
- Bump @langri-sha/projen-cargo to v0.1.0
- Bump @langri-sha/projen-eslint to v0.3.11
- Bump @langri-sha/projen-jest-config to v0.4.12
- Bump @langri-sha/projen-lint-staged to v0.3.12
- Bump @langri-sha/projen-pnpm-workspace to v0.4.5
- Bump @langri-sha/projen-prettier to v0.4.11
- Bump @langri-sha/projen-renovate to v0.4.17
- Bump @langri-sha/projen-swcrc to v0.1.17

### Patches

- Update dependency tsx to v4.23.12 (email not defined)
- Update dependency tsx to v4.23.10 (email not defined)
- Update dependency tsx to v4.23.11 (email not defined)
- Update dependency tsx to v4.23.9 (email not defined)

## 0.26.2

Sun, 09 Aug 2026 08:38:21 GMT

### Patches

- Update dependency tsx to v4.23.8 (email not defined)
- Bump @langri-sha/projen-pnpm-workspace to v0.4.4
- Bump @langri-sha/projen-renovate to v0.4.16
- Bump @langri-sha/projen-swcrc to v0.1.16

## 0.26.1

Sat, 08 Aug 2026 22:14:47 GMT

### Patches

- Update dependency tsx to v4.23.5 (filip.dupanovic@gmail.com)
- Update dependency @types/semver to v7.8.0 (email not defined)
- Bump @langri-sha/projen-pnpm-workspace to v0.4.3
- Bump @langri-sha/projen-renovate to v0.4.15
- Bump @langri-sha/projen-swcrc to v0.1.15

## 0.26.0

Tue, 04 Aug 2026 05:37:32 GMT

### Minor changes

- Supply allowBuilds defaults so pnpm installs do not fail (filip.dupanovic@gmail.com)

## 0.25.1

Tue, 04 Aug 2026 04:27:48 GMT

### Patches

- Restrict addDevDeps in package sources to the guarded helper (filip.dupanovic@gmail.com)
- Narrow eslint peer range, which advertised eslint 9 support eslint-plugin-unicorn does not have (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.7
- Bump @langri-sha/projen-beachball to v0.5.9
- Bump @langri-sha/projen-codeowners to v0.5.9
- Bump @langri-sha/projen-editorconfig to v0.6.9
- Bump @langri-sha/projen-eslint to v0.3.10
- Bump @langri-sha/projen-husky to v0.3.17
- Bump @langri-sha/projen-jest-config to v0.4.11
- Bump @langri-sha/projen-license to v0.3.12
- Bump @langri-sha/projen-lint-staged to v0.3.11
- Bump @langri-sha/projen-lint-synthesized to v0.5.11
- Bump @langri-sha/projen-pnpm-workspace to v0.4.2
- Bump @langri-sha/projen-prettier to v0.4.10
- Bump @langri-sha/projen-readme to v0.1.9
- Bump @langri-sha/projen-renovate to v0.4.14
- Bump @langri-sha/projen-swcrc to v0.1.14
- Bump @langri-sha/projen-typescript-config to v0.5.15
- Bump @langri-sha/vitest to v0.1.9

## 0.25.0

Sun, 02 Aug 2026 14:33:38 GMT

### Minor changes

- Supply @swc/core 1.15.47 and @swc-node/register 1.12.1 (filip.dupanovic@gmail.com)

## 0.24.0

Fri, 31 Jul 2026 20:40:21 GMT

### Minor changes

- Reject a declared version outside the preset's supported peer range (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-jest-config to v0.4.10

## 0.23.0

Wed, 29 Jul 2026 04:19:48 GMT

### Minor changes

- Yield feature dependency pins to the version a project declares for itself (filip.dupanovic@gmail.com)

## 0.22.2

Mon, 27 Jul 2026 22:24:07 GMT

### Patches

- Bump @langri-sha/projen-babel to v0.5.6
- Bump @langri-sha/projen-beachball to v0.5.8
- Bump @langri-sha/projen-codeowners to v0.5.8
- Bump @langri-sha/projen-editorconfig to v0.6.8
- Bump @langri-sha/projen-eslint to v0.3.9
- Bump @langri-sha/projen-husky to v0.3.16
- Bump @langri-sha/projen-jest-config to v0.4.9
- Bump @langri-sha/projen-license to v0.3.11
- Bump @langri-sha/projen-lint-staged to v0.3.10
- Bump @langri-sha/projen-lint-synthesized to v0.5.10
- Bump @langri-sha/projen-pnpm-workspace to v0.4.1
- Bump @langri-sha/projen-prettier to v0.4.9
- Bump @langri-sha/projen-readme to v0.1.8
- Bump @langri-sha/projen-renovate to v0.4.13
- Bump @langri-sha/projen-swcrc to v0.1.13
- Bump @langri-sha/projen-typescript-config to v0.5.14
- Bump @langri-sha/vitest to v0.1.8

## 0.22.1

Mon, 27 Jul 2026 13:35:37 GMT

### Patches

- Bump @langri-sha/projen-pnpm-workspace to v0.4.0

## 0.22.0

Mon, 27 Jul 2026 11:47:16 GMT

### Minor changes

- Hold Renovate updates until pnpm will install them (filip.dupanovic@gmail.com)

## 0.21.2

Mon, 27 Jul 2026 11:38:48 GMT

### Patches

- Bump @langri-sha/projen-babel to v0.5.5
- Bump @langri-sha/projen-beachball to v0.5.7
- Bump @langri-sha/projen-codeowners to v0.5.7
- Bump @langri-sha/projen-editorconfig to v0.6.7
- Bump @langri-sha/projen-eslint to v0.3.8
- Bump @langri-sha/projen-husky to v0.3.15
- Bump @langri-sha/projen-jest-config to v0.4.8
- Bump @langri-sha/projen-license to v0.3.10
- Bump @langri-sha/projen-lint-staged to v0.3.9
- Bump @langri-sha/projen-lint-synthesized to v0.5.9
- Bump @langri-sha/projen-pnpm-workspace to v0.3.8
- Bump @langri-sha/projen-prettier to v0.4.8
- Bump @langri-sha/projen-readme to v0.1.7
- Bump @langri-sha/projen-renovate to v0.4.12
- Bump @langri-sha/projen-swcrc to v0.1.12
- Bump @langri-sha/projen-typescript-config to v0.5.13
- Bump @langri-sha/tsconfig to v1.0.1
- Bump @langri-sha/vitest to v0.1.7

## 0.21.1

Mon, 27 Jul 2026 11:17:23 GMT

### Patches

- Bump @langri-sha/projen-babel to v0.5.4
- Bump @langri-sha/projen-beachball to v0.5.6
- Bump @langri-sha/projen-codeowners to v0.5.6
- Bump @langri-sha/projen-editorconfig to v0.6.6
- Bump @langri-sha/projen-eslint to v0.3.7
- Bump @langri-sha/projen-husky to v0.3.14
- Bump @langri-sha/projen-jest-config to v0.4.7
- Bump @langri-sha/projen-license to v0.3.9
- Bump @langri-sha/projen-lint-staged to v0.3.8
- Bump @langri-sha/projen-lint-synthesized to v0.5.8
- Bump @langri-sha/projen-pnpm-workspace to v0.3.7
- Bump @langri-sha/projen-prettier to v0.4.7
- Bump @langri-sha/projen-readme to v0.1.6
- Bump @langri-sha/projen-renovate to v0.4.11
- Bump @langri-sha/projen-swcrc to v0.1.11
- Bump @langri-sha/projen-typescript-config to v0.5.12
- Bump @langri-sha/tsconfig to v1.0.0
- Bump @langri-sha/vitest to v0.1.6

## 0.21.0

Mon, 27 Jul 2026 04:34:55 GMT

### Minor changes

- Support extending from multiple TypeScript configurations (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.3
- Bump @langri-sha/projen-eslint to v0.3.6
- Bump @langri-sha/projen-jest-config to v0.4.6
- Bump @langri-sha/projen-lint-staged to v0.3.7
- Bump @langri-sha/projen-prettier to v0.4.6

## 0.20.0

Mon, 27 Jul 2026 00:06:02 GMT

### Minor changes

- Derive the projen command from the configured package manager (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.2
- Bump @langri-sha/projen-beachball to v0.5.5
- Bump @langri-sha/projen-codeowners to v0.5.5
- Bump @langri-sha/projen-editorconfig to v0.6.5
- Bump @langri-sha/projen-eslint to v0.3.5
- Bump @langri-sha/projen-husky to v0.3.13
- Bump @langri-sha/projen-jest-config to v0.4.5
- Bump @langri-sha/projen-license to v0.3.8
- Bump @langri-sha/projen-lint-staged to v0.3.6
- Bump @langri-sha/projen-lint-synthesized to v0.5.7
- Bump @langri-sha/projen-pnpm-workspace to v0.3.6
- Bump @langri-sha/projen-prettier to v0.4.5
- Bump @langri-sha/projen-readme to v0.1.5
- Bump @langri-sha/projen-renovate to v0.4.10
- Bump @langri-sha/projen-swcrc to v0.1.10
- Bump @langri-sha/projen-typescript-config to v0.5.11
- Bump @langri-sha/tsconfig to v0.11.1
- Bump @langri-sha/vitest to v0.1.5

## 0.19.2

Sun, 26 Jul 2026 23:32:09 GMT

### Patches

- chore(deps): update dependency jest to v30 (email not defined)
- Bump @langri-sha/projen-babel to v0.5.1
- Bump @langri-sha/projen-beachball to v0.5.4
- Bump @langri-sha/projen-codeowners to v0.5.4
- Bump @langri-sha/projen-editorconfig to v0.6.4
- Bump @langri-sha/projen-eslint to v0.3.4
- Bump @langri-sha/projen-husky to v0.3.12
- Bump @langri-sha/projen-jest-config to v0.4.4
- Bump @langri-sha/projen-license to v0.3.7
- Bump @langri-sha/projen-lint-staged to v0.3.5
- Bump @langri-sha/projen-lint-synthesized to v0.5.6
- Bump @langri-sha/projen-pnpm-workspace to v0.3.5
- Bump @langri-sha/projen-prettier to v0.4.4
- Bump @langri-sha/projen-readme to v0.1.4
- Bump @langri-sha/projen-renovate to v0.4.9
- Bump @langri-sha/projen-swcrc to v0.1.9
- Bump @langri-sha/projen-typescript-config to v0.5.10
- Bump @langri-sha/vitest to v0.1.4

## 0.19.1

Sun, 26 Jul 2026 11:43:48 GMT

### Patches

- Constrain @types/node updates to the Node.js LTS major that minNodeVersion targets (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-husky to v0.3.11
- Bump @langri-sha/projen-typescript-config to v0.5.9

## 0.19.0

Sun, 26 Jul 2026 11:26:46 GMT

### Minor changes

- Emit the Babel 8 config types and require @babel/core@^8 (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-babel to v0.5.0
- Bump @langri-sha/projen-husky to v0.3.10
- Bump @langri-sha/projen-lint-staged to v0.3.4
- Bump @langri-sha/projen-typescript-config to v0.5.8

### Patches

- chore(deps): update dependency lint-staged to v17 (email not defined)

## 0.18.1

Sat, 25 Jul 2026 15:41:25 GMT

### Patches

- chore(deps): update dependency eslint to v10.8.0 (email not defined)
- chore(deps): update dependency tsx to v4.23.1 (email not defined)
- fix(deps): update dependency keyv-file to v5.3.5 (email not defined)
- fix(deps): update dependency nock to v13.5.6 (email not defined)
- Bump @langri-sha/projen-babel to v0.4.3
- Bump @langri-sha/projen-beachball to v0.5.3
- Bump @langri-sha/projen-codeowners to v0.5.3
- Bump @langri-sha/projen-editorconfig to v0.6.3
- Bump @langri-sha/projen-eslint to v0.3.3
- Bump @langri-sha/projen-husky to v0.3.9
- Bump @langri-sha/projen-jest-config to v0.4.3
- Bump @langri-sha/projen-license to v0.3.6
- Bump @langri-sha/projen-lint-staged to v0.3.3
- Bump @langri-sha/projen-lint-synthesized to v0.5.5
- Bump @langri-sha/projen-pnpm-workspace to v0.3.4
- Bump @langri-sha/projen-prettier to v0.4.3
- Bump @langri-sha/projen-readme to v0.1.3
- Bump @langri-sha/projen-renovate to v0.4.8
- Bump @langri-sha/projen-swcrc to v0.1.8
- Bump @langri-sha/projen-typescript-config to v0.5.7
- Bump @langri-sha/tsconfig to v0.11.0
- Bump @langri-sha/vitest to v0.1.3

## 0.18.0

Tue, 21 Jul 2026 22:30:02 GMT

### Minor changes

- Ignore Terraform state (`*.tfstate`, `*.tfstate.*`) and variable (`*.tfvars`, `*.auto.tfvars`) files when `withTerraform` is enabled (filip.dupanovic@gmail.com)

## 0.17.3

Mon, 20 Jul 2026 10:17:52 GMT

### Patches

- Bump @langri-sha/projen-babel to v0.4.2
- Bump @langri-sha/projen-beachball to v0.5.2
- Bump @langri-sha/projen-codeowners to v0.5.2
- Bump @langri-sha/projen-editorconfig to v0.6.2
- Bump @langri-sha/projen-eslint to v0.3.2
- Bump @langri-sha/projen-husky to v0.3.8
- Bump @langri-sha/projen-jest-config to v0.4.2
- Bump @langri-sha/projen-license to v0.3.5
- Bump @langri-sha/projen-lint-staged to v0.3.2
- Bump @langri-sha/projen-lint-synthesized to v0.5.4
- Bump @langri-sha/projen-pnpm-workspace to v0.3.3
- Bump @langri-sha/projen-prettier to v0.4.2
- Bump @langri-sha/projen-readme to v0.1.2
- Bump @langri-sha/projen-renovate to v0.4.7
- Bump @langri-sha/projen-swcrc to v0.1.7
- Bump @langri-sha/projen-typescript-config to v0.5.6
- Bump @langri-sha/tsconfig to v0.10.2
- Bump @langri-sha/vitest to v0.1.2

## 0.17.2

Sun, 19 Jul 2026 21:22:53 GMT

### Patches

- Bump @langri-sha/projen-babel to v0.4.1
- Bump @langri-sha/projen-beachball to v0.5.1
- Bump @langri-sha/projen-codeowners to v0.5.1
- Bump @langri-sha/projen-editorconfig to v0.6.1
- Bump @langri-sha/projen-jest-config to v0.4.1
- Bump @langri-sha/projen-license to v0.3.4
- Bump @langri-sha/projen-lint-staged to v0.3.1
- Bump @langri-sha/projen-readme to v0.1.1

## 0.17.1

Sun, 19 Jul 2026 09:49:58 GMT

### Patches

- Migrate from the deprecated ts-node ESM loader to tsx for Node 24 compatibility (filip.dupanovic@gmail.com)
- fix(deps): update dependency ramda to v0.32.0 (email not defined)
- chore(deps): update dependency typescript to v5.9.3 (email not defined)
- chore(deps): update dependency beachball to v2.65.4 (email not defined)
- chore: widen eslint peer dependency range to ^9.0.0 || ^10.0.0 (filip.dupanovic@gmail.com)
- chore(deps): update dependency prettier to v3.8.3 (email not defined)
- chore(deps): update dependency beachball to v2.65.5 (email not defined)
- chore(deps): update swc monorepo (email not defined)
- Extend the root tsconfig from the concrete '@langri-sha/tsconfig/base' subpath so TypeScript resolves the base config and applies allowJs (filip.dupanovic@gmail.com)
- Bump @langri-sha/projen-eslint to v0.3.1
- Bump @langri-sha/projen-husky to v0.3.7
- Bump @langri-sha/projen-lint-synthesized to v0.5.3
- Bump @langri-sha/projen-pnpm-workspace to v0.3.2
- Bump @langri-sha/projen-prettier to v0.4.1
- Bump @langri-sha/projen-renovate to v0.4.6
- Bump @langri-sha/projen-swcrc to v0.1.6
- Bump @langri-sha/projen-typescript-config to v0.5.5

## 0.17.0

Sun, 17 May 2026 20:22:40 GMT

### Minor changes

- fix(renovate): Migrate to managerFilePatterns and fix regex escaping (bot@langri-sha.com)

### Patches

- chore(deps): update dependency @swc/core to v1.7.25 (email not defined)
- Prioritize security updates for projen configuration files (bot@langri-sha.com)
- chore(deps): update dependency husky to v9.1.7 (email not defined)

## 0.16.0

Thu, 29 Aug 2024 21:44:25 GMT

### Minor changes

- feat(project): Match Renovate with GHA package executions (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency @swc/core to v1.7.6 (email not defined)
- chore(deps): chore(deps): update dependency @swc/core to v1.7.4 (email not defined)
- fix(project): Correct file match pattern for Renovate (filip.dupanovic@gmail.com)

## 0.15.0

Tue, 30 Jul 2024 01:07:42 GMT

### Minor changes

- feat(project): Lint synthesized with ESLint and Prettier when configured (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency husky to v9.1.4 (email not defined)
- chore(deps): chore(deps): update dependency @swc/core to v1.7.3 (email not defined)

## 0.14.0

Sat, 27 Jul 2024 14:06:08 GMT

### Minor changes

- feat(project): Reconfigure ESLint filename for ESM packages (filip.dupanovic@gmail.com)

### Patches

- fix(project): Resolve missing `license-o-matic` declarations (filip.dupanovic@gmail.com)

## 0.13.0

Fri, 26 Jul 2024 21:00:28 GMT

### Minor changes

- feat(project): Add `ReadmeFile` support (filip.dupanovic@gmail.com)
- feat(workspace): Harden Projen component types (filip.dupanovic@gmail.com)
- feat(project): Annotate generated files on root project (filip.dupanovic@gmail.com)
- feat(projectj): Add custom `GitAttributesFile` (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency @swc/core to v1.7.0 (email not defined)
- chore(deps): chore(deps): update dependency projen to v0.84.7 (email not defined)
- chore(deps): chore(deps): update dependency husky to v9.1.0 (email not defined)
- chore(deps): chore(deps): update dependency @swc/core to v1.7.1 (email not defined)
- chore(deps): chore(deps): update dependency typescript to v5.5.4 (email not defined)
- chore(deps): chore(deps): update dependency @swc/core to v1.7.2 (email not defined)
- chore(deps): chore(deps): update dependency husky to v9.1.2 (email not defined)
- chore(deps): chore(deps): update dependency husky to v9.1.3 (email not defined)
- chore(deps): chore(deps): update dependency projen to v0.84.6 (email not defined)

## 0.12.0

Wed, 17 Jul 2024 10:48:16 GMT

### Minor changes

- feat(beachball): Add support for configuring filename (filip.dupanovic@gmail.com)
- feat(project): Change default Projen config filename (filip.dupanovic@gmail.com)
- feat(project): Reconfigure Lint Staged filename for ESM packages (filip.dupanovic@gmail.com)
- feat(project): Reconfigure Prettier filename for ESM packages (filip.dupanovic@gmail.com)
- feat(babel): Migrate to ESM configuration (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency @swc-node/register to v1.10.9 (email not defined)
- chore(deps): chore(deps): update dependency @swc-node/register to v1.10.7 (email not defined)
- fix(project): Apply ESLint ignore patterns to subdirectories (filip.dupanovic@gmail.com)
- fix(workspace): Use correct GitHub directory (filip.dupanovic@gmail.com)
- fix(project): Correctly name Babel configuration for ESM packages (filip.dupanovic@gmail.com)
- chore(deps): chore(deps): update dependency @swc-node/register to v1.10.8 (email not defined)
- fix(project): Use actual Beachball filename (filip.dupanovic@gmail.com)

## 0.11.0

Mon, 08 Jul 2024 21:43:05 GMT

### Minor changes

- feat(project): Add SWC support (filip.dupanovic@gmail.com)
- feat(project): Add peer dependencies (filip.dupanovic@gmail.com)
- feat(project): Add SWC dependencies (filip.dupanovic@gmail.com)
- feat(workspace): Use `vitest` (filip.dupanovic@gmail.com)

### Patches

- fix(projen): Use correct output directory (filip.dupanovic@gmail.com)
- chore(deps): chore(deps): update dependency typescript to v5.5.3 (email not defined)
- chore(deps): chore(deps): update dependency @types/ramda to v0.30.1 (email not defined)
- chore(deps): chore(deps): update dependency typescript to v5.5.2 (email not defined)

## 0.10.0

Sat, 15 Jun 2024 09:09:05 GMT

### Minor changes

- feat(project): Add support for finding all subprojects (filip.dupanovic@gmail.com)
- feat(projen): Simplify options (filip.dupanovic@gmail.com)
- feat(project): Add subproject callback (filip.dupanovic@gmail.com)
- feat(projen): Drop pinning peer dependencies (filip.dupanovic@gmail.com)
- feat(lint-synthesized): Run on all projects (filip.dupanovic@gmail.com)
- feat(project): Simplify project subfiltering (filip.dupanovic@gmail.com)
- feat(project): Add config files to TS" (filip.dupanovic@gmail.com)
- feat(project): Add task for debugging Renovate (filip.dupanovic@gmail.com)
- feat(project): Support assigning package `module` (filip.dupanovic@gmail.com)
- feat(projen): Reconfigure project expressions (filip.dupanovic@gmail.com)
- feat(project): Add support for `lint-staged` (filip.dupanovic@gmail.com)
- feat(project): Add `peerDependenciesMeta` field (filip.dupanovic@gmail.com)
- feat(projen): Reset `install:ci` task (filip.dupanovic@gmail.com)
- feat(project): Automatically configure project references (filip.dupanovic@gmail.com)
- feat(project): Add support for Prettier (filip.dupanovic@gmail.com)
- feat(project): Reconfigure PNPM workspace support (filip.dupanovic@gmail.com)
- feat(project): Add support for configuring ESLint (filip.dupanovic@gmail.com)
- feat(project): Manage package with projen (filip.dupanovic@gmail.com)
- feat(project): Enable Renovate lockfile maintenance (filip.dupanovic@gmail.com)
- feat(project): Reconfigure NPM ignore patterns (filip.dupanovic@gmail.com)
- feat(project): Add support for configuring Babel (filip.dupanovic@gmail.com)
- feat(project): Omit Node.js engine package defaults (filip.dupanovic@gmail.com)
- feat(project): Skip package install on subprojects (filip.dupanovic@gmail.com)
- feat(project): Ignore `dist/` with Git (filip.dupanovic@gmail.com)
- feat(project): Add projen config to TS files (filip.dupanovic@gmail.com)
- feat(project): Improve merging of default options (filip.dupanovic@gmail.com)
- feat(tsconfig): Manage package with projen (filip.dupanovic@gmail.com)
- feat(project): Update Node.js version with Renovate (filip.dupanovic@gmail.com)

### Patches

- fix(project): Ensure package always has version set (filip.dupanovic@gmail.com)
- chore(deps): chore(deps): update dependency projen to v0.82.4 (email not defined)
- fix(project): Match scoped packages with Renovate (filip.dupanovic@gmail.com)
- chore(deps): chore(deps): update dependency projen to v0.82.3 (email not defined)
- chore(deps): fix(deps): update dependency ramda to v0.30.1 (email not defined)
- fix(project): Preserve package versions (filip.dupanovic@gmail.com)
- fix(project): Do not ignore config with ELint (filip.dupanovic@gmail.com)

## 0.9.0

Sat, 25 May 2024 03:25:31 GMT

### Minor changes

- feat(projen): Add support for creating licenses (filip.dupanovic@gmail.com)
- feat(project): Add support for configuring Jest (filip.dupanovic@gmail.com)
- feat(project): Match project dependencies with Renovate (filip.dupanovic@gmail.com)
- feat(project): Add projenrc file to subprojects (filip.dupanovic@gmail.com)
- feat(project): Add support for NPM ignore files (filip.dupanovic@gmail.com)

### Patches

- fix(project): Update documentation URL (filip.dupanovic@gmail.com)
- fix(project): Update matching Renovate dependencies (filip.dupanovic@gmail.com)

## 0.8.1

Tue, 21 May 2024 07:47:40 GMT

### Patches

- fix(project): Remove default tasks for subprojects (filip.dupanovic@gmail.com)

## 0.8.0

Tue, 21 May 2024 05:22:50 GMT

### Minor changes

- feat(projen): Add component for Beacbhall support (filip.dupanovic@gmail.com)
- feat(project): Add stub projen configuration file (filip.dupanovic@gmail.com)
- feat(project): Upgrade PNPM with Renovate (filip.dupanovic@gmail.com)
- feat(project): Add support for Node.js packages (filip.dupanovic@gmail.com)
- feat(project): Match deps in modules with Renovate (filip.dupanovic@gmail.com)
- feat(project): Add support for subprojects (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.81.13 (email not defined)
- chore(deps): chore(deps): update dependency projen to v0.81.15 (email not defined)
- fix(project): Transpile sources only for default task (filip.dupanovic@gmail.com)
- fix(project): Correct Renovate dependency matching (filip.dupanovic@gmail.com)
- fix(projen-project): Lint only package modules (filip.dupanovic@gmail.com)
- fix(project): Add looser dependency matching (filip.dupanovic@gmail.com)

## 0.7.0

Wed, 15 May 2024 06:47:18 GMT

### Minor changes

- feat(projen-project): Add support for configuring TypeScript" (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.81.11 (email not defined)

## 0.6.1

Tue, 14 May 2024 20:41:06 GMT

### Patches

- chore(deps): fix(deps): update dependency ramda to v0.30.0 (email not defined)
- chore(deps): chore(deps): update dependency projen to v0.81.10 (email not defined)

## 0.6.0

Thu, 09 May 2024 07:29:56 GMT

### Minor changes

- feat(eslint): Upgrade to v9 (filip.dupanovic@gmail.com)
- feat(project): Add support for configuring Husky (filip.dupanovic@gmail.com)

## 0.5.0

Mon, 06 May 2024 02:33:10 GMT

### Minor changes

- feat(project): Add support for configuring code owners (filip.dupanovic@gmail.com)
- feat(projen-project): Manage Renovate configuration (filip.dupanovic@gmail.com)

## 0.4.1

Fri, 03 May 2024 12:54:50 GMT

### Patches

- fix(workspace): Correct published paths (filip.dupanovic@gmail.com)

## 0.4.0

Fri, 03 May 2024 10:44:32 GMT

### Minor changes

- feat(project): Configure package build (filip.dupanovic@gmail.com)
- feat(project): Add workspace output ignore patterns (filip.dupanovic@gmail.com)

### Patches

- fix(workspace): Revise build command (filip.dupanovic@gmail.com)

## 0.3.0

Wed, 01 May 2024 23:11:18 GMT

### Minor changes

- feat(project): Add EditorConfig support (filip.dupanovic@gmail.com)

## 0.2.0

Tue, 30 Apr 2024 23:02:33 GMT

### Minor changes

- feat(projen): Add support for configuring Beachball (filip.dupanovic@gmail.com)
- feat(projen): Remove top-level tasks (filip.dupanovic@gmail.com)
- feat(projen): Configure PNPM workspaces (filip.dupanovic@gmail.com)
- feat(projen-project): Configure ESM support (filip.dupanovic@gmail.com)
- feat(projen-projent): Configure linters for synthesized files (filip.dupanovic@gmail.com)
- feat(projen-project): Replace `deepMerge` (filip.dupanovic@gmail.com)
- feat(projen-project): Stub package (filip.dupanovic@gmail.com)
- feat(projen-project): Configure default task (filip.dupanovic@gmail.com)

### Patches

- fix(projen-project): Unignore projen config files (filip.dupanovic@gmail.com)
