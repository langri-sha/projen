# Change Log - projen-ruff

<!-- This log was last generated on Sat, 26 Dec 2026 08:01:08 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.4.0

Sat, 26 Dec 2026 08:01:08 GMT

### Minor changes

- Follow Ruff 0.17.8, which has renamed 198 rules since the last release and dropped the security category. If you select rules by name, use the new names or the rule codes, which have not changed. Ruff still accepts the old names, but the types do not. Replace security with S, plus any DJ and RUF rules you want from it, since Ruff now ignores it with only a warning. The new names need Ruff 0.17.8 or later: https://github.com/astral-sh/ruff/blob/0.17.8/CHANGELOG.md (filip.dupanovic@gmail.com)

### Patches

- Update dependencies

## 0.3.0

Sat, 28 Nov 2026 04:33:32 GMT

### Minor changes

- Follow the Ruff schema, which renames the missing-return-type-undocumented-public-function rule to missing-return-type-public-function (filip.dupanovic@gmail.com)

### Patches

- Regenerate the types from their schemas (288869059+mal-the-kron[bot]@users.noreply.github.com)

## 0.2.2

Tue, 10 Nov 2026 18:53:45 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.5.0
- Update dependency schemastore-to-typescript to v1.4.0

## 0.2.1

Mon, 09 Nov 2026 08:29:08 GMT

### Patches

- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)
- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)

## 0.2.0

Sun, 01 Nov 2026 19:06:54 GMT

### Minor changes

- Ship a jsii assembly in the tarball. The schema typings are now readonly and no longer accept null. (filip.dupanovic@gmail.com)

### Patches

- Update dependency schemastore-to-typescript to v1.2.1
- Update dependency schemastore-to-typescript to v1.3.0
- Update dependency schemastore-to-typescript to v1.2.2

## 0.1.6

Sun, 01 Nov 2026 01:00:47 GMT

### Patches

- Update langri-sha projen toolchain

## 0.1.5

Thu, 22 Oct 2026 22:49:08 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.5

## 0.1.4

Tue, 20 Oct 2026 07:26:45 GMT

### Patches

- Update schemastore-to-typescript to 1.0.4 (filip.dupanovic@gmail.com)

## 0.1.3

Tue, 13 Oct 2026 01:08:30 GMT

### Patches

- Update dependency smol-toml to v1.9.1

## 0.1.2

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.1.1

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-ruff`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.1.0

Fri, 09 Oct 2026 12:57:46 GMT

### Minor changes

- Add a Ruff component, writing ruff.toml (filip.dupanovic@gmail.com)
