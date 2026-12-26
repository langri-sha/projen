# Change Log - projen-pnpm-workspace

<!-- This log was last generated on Sat, 26 Dec 2026 08:01:08 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.6.3

Sat, 26 Dec 2026 08:01:08 GMT

### Patches

- Add the access, ghReleaseTools, referenceTime and warnUnusedOverrides settings, and the object forms of catalog, nodeLinker and permissions (filip.dupanovic@gmail.com)
- Update dependencies

## 0.6.2

Sat, 28 Nov 2026 04:33:32 GMT

### Patches

- Regenerate the types from their schemas (288869059+mal-the-kron[bot]@users.noreply.github.com)

## 0.6.1

Tue, 10 Nov 2026 18:53:45 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.4.0
- Update dependency schemastore-to-typescript to v1.5.0

## 0.6.0

Mon, 09 Nov 2026 08:29:08 GMT

### Minor changes

- `include` is now a map from each included source to the settings it delegates, or `"*"` for all, following pnpm's schema; a list no longer type-checks (filip.dupanovic@gmail.com)

### Patches

- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)
- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)

## 0.5.0

Sun, 01 Nov 2026 19:06:54 GMT

### Minor changes

- Ship a jsii assembly in the tarball, with yaml inlined into it. The schema typings drop the Catalog, Dependency, OptionalDependency, PackageConfig, PeerDependency and PeerDependencyMeta type names and are now exported, and their members are readonly and no longer accept null. (filip.dupanovic@gmail.com)

### Patches

- Update dependency schemastore-to-typescript to v1.2.2
- Update dependency schemastore-to-typescript to v1.3.0
- Update dependency schemastore-to-typescript to v1.2.1

## 0.4.21

Sun, 01 Nov 2026 01:00:47 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.20

Thu, 29 Oct 2026 17:40:58 GMT

### Patches

- Omit an empty packages list from pnpm-workspace.yaml, which Changesets read as a monorepo without packages (filip.dupanovic@gmail.com)

## 0.4.19

Tue, 27 Oct 2026 17:36:03 GMT

### Patches

- Skip subproject paths a packages glob already covers

## 0.4.18

Thu, 22 Oct 2026 22:49:08 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.5

## 0.4.17

Tue, 20 Oct 2026 07:26:45 GMT

### Patches

- Update schemastore-to-typescript to 1.0.4 (filip.dupanovic@gmail.com)

## 0.4.16

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Take over the pnpm-workspace.yaml that projen 0.101.7 and later register, instead of failing synthesis (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.4.15

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-pnpm-workspace`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.4.14

Fri, 09 Oct 2026 12:57:46 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.13

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Document usage in the readme (filip.dupanovic@gmail.com)
- Give the package a plain-text description (filip.dupanovic@gmail.com)

## 0.4.12

Sun, 04 Oct 2026 19:23:27 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.11

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update dependency @langri-sha/tsconfig to v1.1.0
- Update langri-sha projen toolchain

## 0.4.10

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.1
- Update dependency schemastore-to-typescript to v1

## 0.4.9

Fri, 25 Sep 2026 19:50:27 GMT

### Patches

- Generate typings with schemastore-to-typescript from npm (filip.dupanovic@gmail.com)

## 0.4.8

Mon, 21 Sep 2026 10:53:40 GMT

### Patches

- Update dependency yaml to v2.9.1
- Bump @langri-sha/schemastore-to-typescript to v0.2.12
- Bump @langri-sha/vitest to v0.2.0

## 0.4.7

Thu, 10 Sep 2026 07:59:13 GMT

### Patches

- Update dependency tsx to v4.23.13
- Bump @langri-sha/schemastore-to-typescript to v0.2.11

## 0.4.6

Mon, 31 Aug 2026 21:36:20 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.10

## 0.4.5

Fri, 14 Aug 2026 21:44:42 GMT

### Patches

- Drop the advisory peerDependencyMeta.optional its index signature already accepted (filip.dupanovic@gmail.com)
- Update dependency tsx to v4.23.11 (email not defined)
- Update dependency tsx to v4.23.9 (email not defined)
- Update dependency tsx to v4.23.12 (email not defined)
- Update dependency tsx to v4.23.10 (email not defined)
- Bump @langri-sha/schemastore-to-typescript to v0.2.9

## 0.4.4

Sun, 09 Aug 2026 08:38:21 GMT

### Patches

- Update dependency tsx to v4.23.8 (email not defined)

## 0.4.3

Sat, 08 Aug 2026 22:14:47 GMT

### Patches

- Update dependency tsx to v4.23.5 (filip.dupanovic@gmail.com)

## 0.4.2

Tue, 04 Aug 2026 04:27:48 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.8
- Bump @langri-sha/vitest to v0.1.9

## 0.4.1

Mon, 27 Jul 2026 22:24:07 GMT

### Patches

- Fix pnpm-workspace.yaml schema types missing from the published package (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.7
- Bump @langri-sha/vitest to v0.1.8

## 0.4.0

Mon, 27 Jul 2026 13:35:37 GMT

### Minor changes

- Accept every pnpm-workspace.yaml setting, not just packages (filip.dupanovic@gmail.com)

## 0.3.8

Mon, 27 Jul 2026 11:38:48 GMT

### Patches

- Bump @langri-sha/tsconfig to v1.0.1
- Bump @langri-sha/vitest to v0.1.7

## 0.3.7

Mon, 27 Jul 2026 11:17:23 GMT

### Patches

- Bump @langri-sha/tsconfig to v1.0.0
- Bump @langri-sha/vitest to v0.1.6

## 0.3.6

Mon, 27 Jul 2026 00:06:02 GMT

### Patches

- Update the synthesis command in generated file headers (filip.dupanovic@gmail.com)
- Bump @langri-sha/tsconfig to v0.11.1
- Bump @langri-sha/vitest to v0.1.5

## 0.3.5

Sun, 26 Jul 2026 23:32:09 GMT

### Patches

- Bump @langri-sha/vitest to v0.1.4

## 0.3.4

Sat, 25 Jul 2026 15:41:25 GMT

### Patches

- Bump @langri-sha/tsconfig to v0.11.0
- Bump @langri-sha/vitest to v0.1.3

## 0.3.3

Mon, 20 Jul 2026 10:17:52 GMT

### Patches

- Bump @langri-sha/tsconfig to v0.10.2
- Bump @langri-sha/vitest to v0.1.2

## 0.3.2

Sun, 19 Jul 2026 09:49:58 GMT

### Patches

- fix(deps): update dependency yaml to v2.9.0 (email not defined)

## 0.3.1

Sun, 17 May 2026 20:22:40 GMT

### Patches

- fix(deps): update dependency yaml to v2.6.0 (email not defined)

## 0.3.0

Fri, 26 Jul 2024 21:00:28 GMT

### Minor changes

- feat(workspace): Harden Projen component types (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.84.6 (email not defined)
- chore(deps): fix(deps): update dependency yaml to v2.5.0 (email not defined)

## 0.2.1

Wed, 17 Jul 2024 10:48:16 GMT

### Patches

- fix(workspace): Use correct GitHub directory (filip.dupanovic@gmail.com)

## 0.2.0

Mon, 08 Jul 2024 21:43:05 GMT

### Minor changes

- feat(workspace): Use `vitest` (filip.dupanovic@gmail.com)

### Patches

- fix(projen): Use workspace `@langri-sha/tsconfig` (filip.dupanovic@gmail.com)
- fix(projen): Use correct output directory (filip.dupanovic@gmail.com)

## 0.1.0

Sat, 15 Jun 2024 09:09:05 GMT

### Minor changes

- feat(pnpm-workspace): Atomatically add packages (filip.dupanovic@gmail.com)
- feat(pnpm-workspace): Add support for PNPM workspaces (filip.dupanovic@gmail.com)

### Patches

- chore(deps): fix(deps): update dependency yaml to v2.4.4 (email not defined)
- chore(deps): fix(deps): update dependency yaml to v2.4.5 (email not defined)
