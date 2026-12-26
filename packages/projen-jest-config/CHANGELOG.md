# Change Log - projen-jest-config

<!-- This log was last generated on Sat, 26 Dec 2026 08:01:08 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.4.27

Sat, 26 Dec 2026 08:01:08 GMT

### Patches

- Update dependencies
- Update dependency serialize-javascript to v7.1.6

## 0.4.26

Tue, 08 Dec 2026 03:32:17 GMT

### Patches

- Update dependency serialize-javascript to v7.1.5

## 0.4.25

Mon, 09 Nov 2026 08:29:08 GMT

### Patches

- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)
- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)

## 0.4.24

Sun, 01 Nov 2026 19:06:54 GMT

### Patches

- Ship a jsii assembly, inline serialize-javascript into dist/index.js, and install Jest yourself (filip.dupanovic@gmail.com)

## 0.4.23

Tue, 27 Oct 2026 17:10:31 GMT

### Patches

- Update dependency serialize-javascript to v7.1.3
- Update dependency serialize-javascript to v7.1.4

## 0.4.22

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.4.21

Sat, 10 Oct 2026 15:22:36 GMT

### Patches

- Stop pointing the readme at the deprecated jest-config package (filip.dupanovic@gmail.com)

## 0.4.20

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-jest-config`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.4.19

Fri, 09 Oct 2026 12:57:46 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.18

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Give the package a plain-text description (filip.dupanovic@gmail.com)
- Replace a dead URL in the README (filip.dupanovic@gmail.com)

## 0.4.17

Sun, 04 Oct 2026 19:23:27 GMT

### Patches

- Update langri-sha projen toolchain

## 0.4.16

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update dependency @langri-sha/tsconfig to v1.1.0
- Update langri-sha projen toolchain

## 0.4.15

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency serialize-javascript to v7.1.2

## 0.4.14

Mon, 21 Sep 2026 10:53:40 GMT

### Patches

- Stop requiring consumers to install Jest (filip.dupanovic@gmail.com)
- Bump @langri-sha/vitest to v0.2.0

## 0.4.13

Thu, 10 Sep 2026 07:59:13 GMT

### Patches

- Update dependency serialize-javascript to v7.1.1

## 0.4.12

Fri, 14 Aug 2026 21:44:42 GMT

### Patches

- Update dependency serialize-javascript to v7.1.0 (email not defined)

## 0.4.11

Tue, 04 Aug 2026 04:27:48 GMT

### Patches

- Update dependency jest to v30 (email not defined)
- Bump @langri-sha/vitest to v0.1.9

## 0.4.10

Fri, 31 Jul 2026 20:40:21 GMT

### Patches

- Correct the malformed jest peer range, which pnpm 11 rejects (filip.dupanovic@gmail.com)

## 0.4.9

Mon, 27 Jul 2026 22:24:07 GMT

### Patches

- Bump @langri-sha/vitest to v0.1.8

## 0.4.8

Mon, 27 Jul 2026 11:38:48 GMT

### Patches

- Bump @langri-sha/tsconfig to v1.0.1
- Bump @langri-sha/vitest to v0.1.7

## 0.4.7

Mon, 27 Jul 2026 11:17:23 GMT

### Patches

- Bump @langri-sha/tsconfig to v1.0.0
- Bump @langri-sha/vitest to v0.1.6

## 0.4.6

Mon, 27 Jul 2026 04:34:55 GMT

### Patches

- fix(deps): update dependency serialize-javascript to v7 (email not defined)

## 0.4.5

Mon, 27 Jul 2026 00:06:02 GMT

### Patches

- Update the synthesis command in generated file headers (filip.dupanovic@gmail.com)
- Bump @langri-sha/tsconfig to v0.11.1
- Bump @langri-sha/vitest to v0.1.5

## 0.4.4

Sun, 26 Jul 2026 23:32:09 GMT

### Patches

- Bump @langri-sha/vitest to v0.1.4

## 0.4.3

Sat, 25 Jul 2026 15:41:25 GMT

### Patches

- Bump @langri-sha/tsconfig to v0.11.0
- Bump @langri-sha/vitest to v0.1.3

## 0.4.2

Mon, 20 Jul 2026 10:17:52 GMT

### Patches

- Bump @langri-sha/tsconfig to v0.10.2
- Bump @langri-sha/vitest to v0.1.2

## 0.4.1

Sun, 19 Jul 2026 21:22:53 GMT

### Patches

- chore: publish the projen ^0.86.0 peer range (in source since 2024-08-31, never released) (filip.dupanovic@gmail.com)

## 0.4.0

Fri, 26 Jul 2024 21:00:28 GMT

### Minor changes

- feat(workspace): Harden Projen component types (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.84.6 (email not defined)

## 0.3.1

Wed, 17 Jul 2024 10:48:16 GMT

### Patches

- fix(workspace): Use correct GitHub directory (filip.dupanovic@gmail.com)

## 0.3.0

Mon, 08 Jul 2024 21:43:05 GMT

### Minor changes

- feat(workspace): Use `vitest` (filip.dupanovic@gmail.com)

### Patches

- fix(projen): Use correct output directory (filip.dupanovic@gmail.com)

## 0.2.0

Sat, 15 Jun 2024 09:09:05 GMT

### Minor changes

- feat(projen): Reconfigure project expressions (filip.dupanovic@gmail.com)
- feat(project): Reconfigure NPM ignore patterns (filip.dupanovic@gmail.com)
- feat(jest-config): Relax serialized output (filip.dupanovic@gmail.com)
- feat(projen): Drop pinning peer dependencies (filip.dupanovic@gmail.com)
- feat(project): Omit Node.js engine package defaults (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.82.3 (email not defined)

## 0.1.0

Sat, 25 May 2024 03:25:31 GMT

### Minor changes

- feat(jest-config): Add package for configuring Jest (filip.dupanovic@gmail.com)
- feat(project): Add projenrc file to subprojects (filip.dupanovic@gmail.com)

### Patches

- fix(jest): Update documentation URL (filip.dupanovic@gmail.com)
