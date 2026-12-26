# Change Log - projen-swcrc

<!-- This log was last generated on Sat, 26 Dec 2026 08:01:08 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.2.3

Sat, 26 Dec 2026 08:01:08 GMT

### Patches

- Update dependencies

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

- Name the types lifted out of inline objects without the Option1 suffix: JsMinifyOptionsExtractComments, JsMinifyOptionsFormatComments and ReactConfigRefresh. (filip.dupanovic@gmail.com)
- Ship a jsii assembly in the tarball. The SWC options are now readonly and no longer accept null, the generated types are exported without the names jsii can't represent, such as MatchPattern, and @swc/core is no longer a peer dependency. (filip.dupanovic@gmail.com)

### Patches

- Update dependency schemastore-to-typescript to v1.2.1
- Update dependency schemastore-to-typescript to v1.2.2
- Update dependency schemastore-to-typescript to v1.3.0

## 0.1.32

Sun, 01 Nov 2026 01:00:47 GMT

### Patches

- Update langri-sha projen toolchain

## 0.1.31

Thu, 22 Oct 2026 22:49:08 GMT

### Patches

- Update dependency schemastore-to-typescript to v1.0.5

## 0.1.30

Tue, 20 Oct 2026 07:26:45 GMT

### Patches

- Update schemastore-to-typescript to 1.0.4 (filip.dupanovic@gmail.com)

## 0.1.29

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.1.28

Sat, 10 Oct 2026 15:22:36 GMT

### Patches

- Fix the readme's import name (filip.dupanovic@gmail.com)
- Fix the component's description (filip.dupanovic@gmail.com)

## 0.1.27

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-swcrc`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.1.26

Fri, 09 Oct 2026 12:57:46 GMT

### Patches

- Update langri-sha projen toolchain

## 0.1.25

Wed, 07 Oct 2026 10:17:44 GMT

### Patches

- Give the package a plain-text description (filip.dupanovic@gmail.com)

## 0.1.24

Sun, 04 Oct 2026 19:23:27 GMT

### Patches

- Update langri-sha projen toolchain

## 0.1.23

Fri, 02 Oct 2026 20:07:58 GMT

### Patches

- Update langri-sha projen toolchain
- Update dependency @langri-sha/tsconfig to v1.1.0

## 0.1.22

Wed, 30 Sep 2026 11:26:36 GMT

### Patches

- Update dependency schemastore-to-typescript to v1
- Update dependency schemastore-to-typescript to v1.0.1

## 0.1.21

Fri, 25 Sep 2026 19:50:27 GMT

### Patches

- Generate typings with schemastore-to-typescript from npm (filip.dupanovic@gmail.com)

## 0.1.20

Mon, 21 Sep 2026 10:53:40 GMT

### Patches

- Stop requiring consumers to install SWC (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.12
- Bump @langri-sha/vitest to v0.2.0

## 0.1.19

Thu, 10 Sep 2026 07:59:13 GMT

### Patches

- Update dependency tsx to v4.23.13
- Bump @langri-sha/schemastore-to-typescript to v0.2.11

## 0.1.18

Mon, 31 Aug 2026 21:36:20 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.10

## 0.1.17

Fri, 14 Aug 2026 21:44:42 GMT

### Patches

- Update dependency tsx to v4.23.10 (email not defined)
- Update dependency tsx to v4.23.9 (email not defined)
- Update dependency tsx to v4.23.11 (email not defined)
- Update dependency tsx to v4.23.12 (email not defined)
- Drop the advisory CallerOptions.name its index signature already accepted (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.9

## 0.1.16

Sun, 09 Aug 2026 08:38:21 GMT

### Patches

- Update dependency tsx to v4.23.8 (email not defined)

## 0.1.15

Sat, 08 Aug 2026 22:14:47 GMT

### Patches

- Update dependency tsx to v4.23.5 (filip.dupanovic@gmail.com)

## 0.1.14

Tue, 04 Aug 2026 04:27:48 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.8
- Bump @langri-sha/vitest to v0.1.9

## 0.1.13

Mon, 27 Jul 2026 22:24:07 GMT

### Patches

- Fix .swcrc schema types missing from the published package (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.7
- Bump @langri-sha/vitest to v0.1.8

## 0.1.12

Mon, 27 Jul 2026 11:38:48 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.6
- Bump @langri-sha/tsconfig to v1.0.1
- Bump @langri-sha/vitest to v0.1.7

## 0.1.11

Mon, 27 Jul 2026 11:17:23 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.5
- Bump @langri-sha/tsconfig to v1.0.0
- Bump @langri-sha/vitest to v0.1.6

## 0.1.10

Mon, 27 Jul 2026 00:06:02 GMT

### Patches

- Update the synthesis command in generated file headers (filip.dupanovic@gmail.com)
- Bump @langri-sha/schemastore-to-typescript to v0.2.4
- Bump @langri-sha/tsconfig to v0.11.1
- Bump @langri-sha/vitest to v0.1.5

## 0.1.9

Sun, 26 Jul 2026 23:32:09 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.3
- Bump @langri-sha/vitest to v0.1.4

## 0.1.8

Sat, 25 Jul 2026 15:41:25 GMT

### Patches

- chore(deps): update dependency tsx to v4.23.1 (email not defined)
- Bump @langri-sha/schemastore-to-typescript to v0.2.2
- Bump @langri-sha/tsconfig to v0.11.0
- Bump @langri-sha/vitest to v0.1.3

## 0.1.7

Mon, 20 Jul 2026 10:17:52 GMT

### Patches

- Bump @langri-sha/schemastore-to-typescript to v0.2.1
- Bump @langri-sha/tsconfig to v0.10.2
- Bump @langri-sha/vitest to v0.1.2

## 0.1.6

Sun, 19 Jul 2026 09:49:58 GMT

### Patches

- Migrate from the deprecated ts-node ESM loader to tsx for Node 24 compatibility (filip.dupanovic@gmail.com)

## 0.1.5

Sun, 17 May 2026 20:22:40 GMT

### Patches

- fix(projen-swcrc): Use correct type name from generated schema (bot@langri-sha.com)

## 0.1.2

Fri, 26 Jul 2024 21:00:29 GMT

### Patches

- chore(deps): chore(deps): update dependency projen to v0.84.6 (email not defined)

## 0.1.1

Wed, 17 Jul 2024 10:48:16 GMT

### Patches

- fix(workspace): Use correct GitHub directory (filip.dupanovic@gmail.com)

## 0.1.0

Mon, 08 Jul 2024 21:43:05 GMT

### Minor changes

- feat(swcrc): Add support for configuring SWC (filip.dupanovic@gmail.com)

### Patches

- fix(swcrc): Remove JSON marker (filip.dupanovic@gmail.com)
