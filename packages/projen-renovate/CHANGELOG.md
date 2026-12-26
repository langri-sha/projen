# Change Log - projen-renovate

<!-- This log was last generated on Sat, 26 Dec 2026 08:01:09 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.7.0

Sat, 26 Dec 2026 08:01:09 GMT

### Minor changes

- Remove dnsCache from hostRules, as Renovate did. It had no effect, so delete it if you set it. Add the elm and rebar managers, and the groupByBaseBranch, minimumReleaseAgeExcludeSecurityUpdates and pnpmMinimumReleaseAgeExcludePrune options (filip.dupanovic@gmail.com)

### Patches

- Update dependencies

## 0.6.0

Sat, 28 Nov 2026 04:33:32 GMT

### Minor changes

- Follow the Renovate schema, which turns dependencyDashboard into an object and moves customizeDashboard and the dependencyDashboard* options into it (filip.dupanovic@gmail.com)

### Patches

- Regenerate the types from their schemas (288869059+mal-the-kron[bot]@users.noreply.github.com)

## 0.5.2

Tue, 10 Nov 2026 18:53:45 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.4.0
- Regenerate the types from their schemas (288869059+mal-the-kron[bot]@users.noreply.github.com)
- Update dependency schemastore-to-typescript to v1.5.0

## 0.5.1

Mon, 09 Nov 2026 08:29:08 GMT

### Patches

- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)
- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)

## 0.5.0

Sun, 01 Nov 2026 19:06:54 GMT

### Minor changes

- Generate the Renovate typings in the mode jsii can represent: their members are now readonly, null stays accepted, the generated schema types are now exported, and a jsii assembly ships in the tarball (filip.dupanovic@gmail.com)

### Patches

- Update dependency schemastore-to-typescript to v1.2.1
- Update dependency schemastore-to-typescript to v1.3.0
- Update dependency schemastore-to-typescript to v1.2.2

## 0.4.31

Sun, 01 Nov 2026 01:00:47 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.30

Thu, 22 Oct 2026 22:49:08 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.5

## 0.4.29

Tue, 20 Oct 2026 07:26:45 GMT

### Patches

- Update schemastore-to-typescript to 1.0.4 (filip.dupanovic@gmail.com)

## 0.4.28

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)
- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)

## 0.4.27

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-renovate`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.4.26

Fri, 09 Oct 2026 12:57:46 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.25

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Give the package a plain-text description (filip.dupanovic@gmail.com)

## 0.4.24

Sun, 04 Oct 2026 19:23:27 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.23

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update dependency @langri-sha/tsconfig to v1.1.0
- Update langri-sha projen toolchain

## 0.4.22

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency schemastore-to-typescript to v1
- Update dependency schemastore-to-typescript to v1.0.1

## 0.4.21

Fri, 25 Sep 2026 19:50:27 GMT

### Patches

- Generate typings with schemastore-to-typescript from npm (filip.dupanovic@gmail.com)

## 0.4.20

Mon, 21 Sep 2026 10:53:40 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.12
- Bump @langri-sha/vitest to v0.2.0

## 0.4.19

Thu, 10 Sep 2026 07:59:13 GMT

### Patches

- Update dependency tsx to v4.23.13
- Bump @langri-sha/schemastore-to-typescript to v0.2.11

## 0.4.18

Mon, 31 Aug 2026 21:36:20 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.10

## 0.4.17

Fri, 14 Aug 2026 21:44:42 GMT

### Patches

- Update dependency tsx to v4.23.12 (email not defined)
- Update dependency tsx to v4.23.11 (email not defined)
- Update dependency tsx to v4.23.9 (email not defined)
- Update dependency tsx to v4.23.10 (email not defined)
- Bump @langri-sha/schemastore-to-typescript to v0.2.9

## 0.4.16

Sun, 09 Aug 2026 08:38:21 GMT

### Patches

- Update dependency tsx to v4.23.8 (email not defined)

## 0.4.15

Sat, 08 Aug 2026 22:14:47 GMT

### Patches

- Update dependency tsx to v4.23.5 (filip.dupanovic@gmail.com)

## 0.4.14

Tue, 04 Aug 2026 04:27:48 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.8
- Bump @langri-sha/vitest to v0.1.9

## 0.4.13

Mon, 27 Jul 2026 22:24:07 GMT

### Patches

- Fix Renovate schema types missing from the published package (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.7
- Bump @langri-sha/vitest to v0.1.8

## 0.4.12

Mon, 27 Jul 2026 11:38:48 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.6
- Bump @langri-sha/tsconfig to v1.0.1
- Bump @langri-sha/vitest to v0.1.7

## 0.4.11

Mon, 27 Jul 2026 11:17:23 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.5
- Bump @langri-sha/tsconfig to v1.0.0
- Bump @langri-sha/vitest to v0.1.6

## 0.4.10

Mon, 27 Jul 2026 00:06:02 GMT

### Patches

- Update the synthesis command in generated file headers (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.4
- Bump @langri-sha/tsconfig to v0.11.1
- Bump @langri-sha/vitest to v0.1.5

## 0.4.9

Sun, 26 Jul 2026 23:32:09 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.3
- Bump @langri-sha/vitest to v0.1.4

## 0.4.8

Sat, 25 Jul 2026 15:41:25 GMT

### Patches

- chore(deps): update dependency tsx to v4.23.1 (email not defined)
- Bump @langri-sha/schemastore-to-typescript to v0.2.2
- Bump @langri-sha/tsconfig to v0.11.0
- Bump @langri-sha/vitest to v0.1.3

## 0.4.7

Mon, 20 Jul 2026 10:17:52 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.1
- Bump @langri-sha/tsconfig to v0.10.2
- Bump @langri-sha/vitest to v0.1.2

## 0.4.6

Sun, 19 Jul 2026 09:49:58 GMT

### Patches

- Migrate from the deprecated ts-node ESM loader to tsx for Node 24 compatibility (filip.dupanovic@gmail.com)

## 0.4.5

Sun, 17 May 2026 20:22:40 GMT

### Patches

- fix(projen-renovate): Update import for renamed schema type (filip.dupanovic@gmail.com)
- fix(projen-renovate): use stable Renovate schema type from schemastore-to-typescript (filip.dupanovic@gmail.com)

## 0.4.2

Fri, 26 Jul 2024 21:00:29 GMT

### Patches

- chore(deps): chore(deps): update dependency projen to v0.84.6 (email not defined)

## 0.4.1

Wed, 17 Jul 2024 10:48:16 GMT

### Patches

- fix(workspace): Use correct GitHub directory (filip.dupanovic@gmail.com)

## 0.4.0

Mon, 08 Jul 2024 21:43:05 GMT

### Minor changes

- feat(renovate): Remove Renovate dependency (filip.dupanovic@gmail.com)
- feat(workspace): Use `vitest` (filip.dupanovic@gmail.com)

### Patches

- fix(projen): Use correct output directory (filip.dupanovic@gmail.com)

## 0.3.0

Sat, 15 Jun 2024 09:09:05 GMT

### Minor changes

- feat(renovate): Manage with projen (filip.dupanovic@gmail.com)
- feat(projen): Drop pinning peer dependencies (filip.dupanovic@gmail.com)
- feat(project): Omit Node.js engine package defaults (filip.dupanovic@gmail.com)
- feat(projen): Reconfigure project expressions (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.82.3 (email not defined)

## 0.2.3

Tue, 21 May 2024 05:22:50 GMT

### Patches

- chore(deps): chore(deps): update dependency projen to v0.81.13 (email not defined)
- chore(deps): chore(deps): update dependency projen to v0.81.15 (email not defined)

## 0.2.2

Wed, 15 May 2024 06:47:18 GMT

### Patches

- chore(deps): chore(deps): update dependency projen to v0.81.11 (email not defined)

## 0.2.1

Tue, 14 May 2024 20:41:06 GMT

### Patches

- chore(deps): chore(deps): update dependency projen to v0.81.10 (email not defined)

## 0.2.0

Mon, 06 May 2024 02:33:10 GMT

### Minor changes

- feat(renovate): Migrate to JSON5 (filip.dupanovic@gmail.com)
