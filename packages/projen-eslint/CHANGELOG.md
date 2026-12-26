# Change Log - projen-eslint

<!-- This log was last generated on Sat, 26 Dec 2026 08:01:09 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.3.27

Sat, 26 Dec 2026 08:01:09 GMT

### Patches

- Update dependency serialize-javascript to v7.1.6
- Update dependency eslint to v10.17.0
- Update dependencies

## 0.3.26

Tue, 08 Dec 2026 03:32:17 GMT

### Patches

- Update dependency serialize-javascript to v7.1.5
- Update dependency eslint to v10.16.0

## 0.3.25

Sat, 28 Nov 2026 04:33:32 GMT

### Patches

- Update dependency eslint to v10.15.0

## 0.3.24

Mon, 09 Nov 2026 08:29:08 GMT

### Patches

- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)
- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)

## 0.3.23

Wed, 04 Nov 2026 01:55:45 GMT

### Patches

- Update dependency eslint to v10.14.0

## 0.3.22

Sun, 01 Nov 2026 19:06:54 GMT

### Patches

- Ship a jsii assembly, inline serialize-javascript into dist/index.js, and install ESLint yourself (filip.dupanovic@gmail.com)

## 0.3.21

Tue, 27 Oct 2026 17:10:31 GMT

### Patches

- Update dependency serialize-javascript to v7.1.3
- Update dependency serialize-javascript to v7.1.4

## 0.3.20

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)
- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)

## 0.3.19

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-eslint`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.3.18

Fri, 09 Oct 2026 12:57:46 GMT

### Patches

- Update langri-sha projen toolchain

## 0.3.17

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Fix the usage example in the README (filip.dupanovic@gmail.com)
- Give the package a plain-text description (filip.dupanovic@gmail.com)

## 0.3.16

Sun, 04 Oct 2026 19:23:27 GMT

### Patches

- Update langri-sha projen toolchain

## 0.3.15

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update langri-sha projen toolchain
- Update dependency @langri-sha/tsconfig to v1.1.0

## 0.3.14

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency serialize-javascript to v7.1.2

## 0.3.13

Mon, 21 Sep 2026 10:53:40 GMT

### Patches

- Stop requiring consumers to install ESLint (filip.dupanovic@gmail.com)
- Bump @langri-sha/vitest to v0.2.0

## 0.3.12

Thu, 10 Sep 2026 07:59:13 GMT

### Patches

- Update dependency serialize-javascript to v7.1.1

## 0.3.11

Fri, 14 Aug 2026 21:44:42 GMT

### Patches

- Update dependency serialize-javascript to v7.1.0 (email not defined)

## 0.3.10

Tue, 04 Aug 2026 04:27:48 GMT

### Patches

- Narrow eslint peer range, which advertised eslint 9 support eslint-plugin-unicorn does not have (filip.dupanovic@gmail.com)
- Bump @langri-sha/vitest to v0.1.9

## 0.3.9

Mon, 27 Jul 2026 22:24:07 GMT

### Patches

- Bump @langri-sha/vitest to v0.1.8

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

Mon, 27 Jul 2026 04:34:55 GMT

### Patches

- fix(deps): update dependency serialize-javascript to v7 (email not defined)

## 0.3.5

Mon, 27 Jul 2026 00:06:02 GMT

### Patches

- Update the synthesis command in generated file headers (filip.dupanovic@gmail.com)
- Bump @langri-sha/tsconfig to v0.11.1
- Bump @langri-sha/vitest to v0.1.5

## 0.3.4

Sun, 26 Jul 2026 23:32:09 GMT

### Patches

- Bump @langri-sha/vitest to v0.1.4

## 0.3.3

Sat, 25 Jul 2026 15:41:25 GMT

### Patches

- Bump @langri-sha/tsconfig to v0.11.0
- Bump @langri-sha/vitest to v0.1.3

## 0.3.2

Mon, 20 Jul 2026 10:17:52 GMT

### Patches

- Bump @langri-sha/tsconfig to v0.10.2
- Bump @langri-sha/vitest to v0.1.2

## 0.3.1

Sun, 19 Jul 2026 09:49:58 GMT

### Patches

- chore: widen eslint peer dependency range to ^9.0.0 || ^10.0.0 (filip.dupanovic@gmail.com)

## 0.3.0

Fri, 26 Jul 2024 21:00:29 GMT

### Minor changes

- feat(workspace): Harden Projen component types (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.84.6 (email not defined)

## 0.2.1

Wed, 17 Jul 2024 10:48:16 GMT

### Patches

- fix(workspace): Use correct GitHub directory (filip.dupanovic@gmail.com)

## 0.2.0

Mon, 08 Jul 2024 21:43:05 GMT

### Minor changes

- feat(workspace): Use `vitest` (filip.dupanovic@gmail.com)

### Patches

- fix(projen): Use correct output directory (filip.dupanovic@gmail.com)

## 0.1.0

Sat, 15 Jun 2024 09:09:05 GMT

### Minor changes

- feat(projen): Reconfigure project expressions (filip.dupanovic@gmail.com)
- feat(projen): Drop pinning peer dependencies (filip.dupanovic@gmail.com)
- feat(project): Reconfigure NPM ignore patterns (filip.dupanovic@gmail.com)
- feat(eslint): Add component for configuring ESLint (filip.dupanovic@gmail.com)
- feat(project): Omit Node.js engine package defaults (filip.dupanovic@gmail.com)

### Patches

- chore(deps): chore(deps): update dependency projen to v0.82.3 (email not defined)
