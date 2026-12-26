# Change Log - projen-uv

<!-- This log was last generated on Sat, 26 Dec 2026 08:01:08 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.3.3

Sat, 26 Dec 2026 08:01:08 GMT

### Patches

- Add the attestations, proxy-index and tls-ca-store settings, and artifact-base-url and exclude-newer-package for an index (filip.dupanovic@gmail.com)
- Update dependencies

## 0.3.2

Tue, 10 Nov 2026 18:53:45 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.5.0
- Update dependency schemastore-to-typescript to v1.4.0

## 0.3.1

Mon, 09 Nov 2026 08:29:08 GMT

### Patches

- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)
- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)

## 0.3.0

Wed, 04 Nov 2026 01:55:45 GMT

### Minor changes

- Publish a jsii assembly, which omits the project, dependency-groups and build-system tables, every tool table but uv, and the uv options spelled with a hyphen. (filip.dupanovic@gmail.com)

## 0.2.6

Sun, 01 Nov 2026 19:06:54 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.2.1
- Update dependency schemastore-to-typescript to v1.2.2
- Update dependency schemastore-to-typescript to v1.3.0

## 0.2.5

Sun, 01 Nov 2026 01:00:47 GMT

### Patches

- Update langri-sha projen toolchain

## 0.2.4

Thu, 22 Oct 2026 22:49:08 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.5

## 0.2.3

Tue, 20 Oct 2026 07:26:45 GMT

### Patches

- Update schemastore-to-typescript to 1.0.4 (filip.dupanovic@gmail.com)

## 0.2.2

Tue, 13 Oct 2026 01:08:30 GMT

### Patches

- Update dependency smol-toml to v1.9.1

## 0.2.1

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.2.0

Sat, 10 Oct 2026 05:05:17 GMT

### Minor changes

- Add `installCommand` to `UvPackage` and `UvWorkspace`, reporting the command that syncs a project's dependencies (filip.dupanovic@gmail.com)

### Patches

- Publish as `projen-uv`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.1.6

Fri, 09 Oct 2026 12:57:46 GMT

### Patches

- Update langri-sha projen toolchain
- Document how the preset has Renovate move pythonVersion (filip.dupanovic@gmail.com)

## 0.1.5

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Give the package a plain-text description (filip.dupanovic@gmail.com)

## 0.1.4

Sun, 04 Oct 2026 19:23:27 GMT

### Patches

- Update langri-sha projen toolchain

## 0.1.3

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update langri-sha projen toolchain
- Update dependency @langri-sha/tsconfig to v1.1.0

## 0.1.2

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.1
- Update dependency schemastore-to-typescript to v1
- Update dependency smol-toml to v1.9.0

## 0.1.1

Fri, 25 Sep 2026 19:50:27 GMT

### Patches

- Generate typings with schemastore-to-typescript from npm (filip.dupanovic@gmail.com)

## 0.1.0

Mon, 21 Sep 2026 10:53:40 GMT

### Minor changes

- Add uv workspace and package components (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.12
- Bump @langri-sha/vitest to v0.2.0
