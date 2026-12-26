# Change Log - projen-dagger

<!-- This log was last generated on Sat, 26 Dec 2026 20:05:56 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.5.6

Sat, 26 Dec 2026 20:05:56 GMT

### Patches

- Update dependency dagger/dagger to v1.0.0

## 0.5.5

Sat, 26 Dec 2026 08:01:09 GMT

### Patches

- Update dependency dagger/dagger to v1.0.0-beta.32
- Update dependencies
- Describe a workspace module's main setting (filip.dupanovic@gmail.com)

## 0.5.4

Tue, 08 Dec 2026 03:32:17 GMT

### Patches

- Update dependency dagger/dagger to v1.0.0-beta.31

## 0.5.3

Sat, 28 Nov 2026 04:33:32 GMT

### Patches

- Update dependency dagger/dagger to v1.0.0-beta.26

## 0.5.2

Tue, 10 Nov 2026 18:53:45 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.5.0
- Update dependency schemastore-to-typescript to v1.4.0

## 0.5.1

Mon, 09 Nov 2026 08:29:08 GMT

### Patches

- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)
- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)

## 0.5.0

Wed, 04 Nov 2026 01:55:45 GMT

### Minor changes

- Publish a jsii assembly, which omits the workspace option and each module's runtime, dependencies, codegen and clients. The generated Dagger configuration types and `DaggerModuleOptions` become readonly, and `SDK` is renamed `Sdk`. (filip.dupanovic@gmail.com)

## 0.4.2

Sun, 01 Nov 2026 19:06:54 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.2.2
- Update dependency schemastore-to-typescript to v1.3.0
- Update dependency schemastore-to-typescript to v1.2.1

## 0.4.1

Sun, 01 Nov 2026 01:00:47 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.0

Tue, 27 Oct 2026 17:10:31 GMT

### Minor changes

- Generate the module and workspace config types from SchemaStore

## 0.3.6

Tue, 13 Oct 2026 20:46:26 GMT

### Patches

- Document how the preset has Renovate move the workflow Dagger pin (filip.dupanovic@gmail.com)
- Document pinning Dagger's own modules in the github.com form (filip.dupanovic@gmail.com)

## 0.3.5

Tue, 13 Oct 2026 01:08:30 GMT

### Patches

- Update dependency smol-toml to v1.9.1

## 0.3.4

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.3.3

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-dagger`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.3.2

Fri, 09 Oct 2026 12:57:46 GMT

### Patches

- Update langri-sha projen toolchain

## 0.3.1

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Give the package a plain-text description (filip.dupanovic@gmail.com)

## 0.3.0

Sun, 04 Oct 2026 19:23:27 GMT

### Minor changes

- Synthesize Dagger 1.0 dagger-module.toml and dagger.toml in place of dagger.json, the SDK tasks and modules.yml (filip.dupanovic@gmail.com)

### Patches

- Update langri-sha projen toolchain

## 0.2.4

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update dependency @langri-sha/tsconfig to v1.1.0
- Update langri-sha projen toolchain

## 0.2.3

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.1
- Update dependency schemastore-to-typescript to v1

## 0.2.2

Fri, 25 Sep 2026 19:50:27 GMT

### Patches

- Generate typings with schemastore-to-typescript from npm (filip.dupanovic@gmail.com)

## 0.2.1

Mon, 21 Sep 2026 10:53:40 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.12
- Bump @langri-sha/vitest to v0.2.0

## 0.2.0

Thu, 10 Sep 2026 07:59:13 GMT

### Minor changes

- Retire the Renovate arrays and the .prettierignore reach-in (filip.dupanovic@gmail.com)
- Synthesize dagger.json module manifests (filip.dupanovic@gmail.com)
- Synthesize dagger.json module manifests (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.11

### Patches

- Update dependency pnpm to v11.25.0
- Update dependency pnpm to v12
- fix(deps): update dependency pnpm to v12.3.4
- Restore the pnpm setup action reference Renovate rewrote as a pnpm version (filip.dupanovic@gmail.com)

## 0.1.0

Mon, 31 Aug 2026 21:36:20 GMT

### Minor changes

- Add a projen component for Dagger TypeScript module repositories (filip.dupanovic@gmail.com)

### Patches

- Update dependency pnpm to v11
- Update dependency pnpm to v0.75.0
