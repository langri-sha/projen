# Change Log - projen-skills

<!-- This log was last generated on Sat, 26 Dec 2026 20:05:56 GMT and should not be manually modified. -->

<!-- Start content -->

## 0.3.10

Sat, 26 Dec 2026 20:05:56 GMT

### Patches

- Keep the skills CLI out of .gitignore

## 0.3.9

Sat, 26 Dec 2026 08:01:08 GMT

### Patches

- Update dependency skills to v1.12.1
- Update dependencies
- Update dependency vercel-labs/skills to v1.11.0
- Update dependency skills to v1.11.0
- Update dependency @types/node to v24.19.5
- Build against the Node.js 26 typings. (filip.dupanovic@gmail.com)
- Update dependency vercel-labs/skills to v1.12.2
- Update dependency skills to v1.12.2
- Update dependency vercel-labs/skills to v1.12.1

## 0.3.8

Wed, 09 Dec 2026 19:27:40 GMT

### Patches

- Sync only the skills the project declares, not those its dependencies publish (filip.dupanovic@gmail.com)

## 0.3.7

Tue, 08 Dec 2026 03:32:17 GMT

### Patches

- Update dependency @types/node to v24.19.4
- Update dependency @types/node to v24.19.3
- Update dependency skills to v1.9.1
- Update dependency skills to v1.10.1
- Update dependency vercel-labs/skills to v1.9.1
- Update dependency vercel-labs/skills to v1.10.0
- Update dependency skills to v1.10.0
- Update dependency vercel-labs/skills to v1.10.1

## 0.3.6

Sat, 28 Nov 2026 04:33:32 GMT

### Patches

- Update dependency vercel-labs/skills to v1.8.1
- Update dependency skills to v1.8.0
- Update dependency skills to v1.9.0
- Update dependency vercel-labs/skills to v1.8.0
- Update dependency skills to v1.8.1
- Update dependency vercel-labs/skills to v1.9.0

## 0.3.5

Mon, 09 Nov 2026 08:29:08 GMT

### Patches

- Peer constructs when compiling with jsii (filip.dupanovic@gmail.com)
- Silence the JSII6 warning when compiling with jsii (filip.dupanovic@gmail.com)

## 0.3.4

Fri, 06 Nov 2026 23:37:31 GMT

### Patches

- Update dependency vercel-labs/skills to v1.7.6
- Update dependency skills to v1.7.6

## 0.3.3

Thu, 05 Nov 2026 22:44:39 GMT

### Patches

- Update dependency vercel-labs/skills to v1.7.5
- Update dependency skills to v1.7.5

## 0.3.2

Wed, 04 Nov 2026 01:55:45 GMT

### Patches

- Update dependency vercel-labs/skills to v1.7.4

## 0.3.1

Sun, 01 Nov 2026 19:06:54 GMT

### Patches

- Ship a jsii assembly in the tarball, and install the skills CLI yourself (filip.dupanovic@gmail.com)

## 0.3.0

Thu, 29 Oct 2026 17:17:09 GMT

### Minor changes

- Accept a release tag such as v1.2.3 as the ref of a git skill source (filip.dupanovic@gmail.com)

### Patches

- Pass --no-frozen-lockfile when synthesis syncs, so CLI releases that freeze the lock in CI still regenerate it (filip.dupanovic@gmail.com)

## 0.2.0

Tue, 27 Oct 2026 18:24:05 GMT

### Minor changes

- Commit the installed skills with the ignore option (filip.dupanovic@gmail.com)

## 0.1.3

Tue, 13 Oct 2026 20:46:26 GMT

### Patches

- Update dependency @types/node to v24.19.2

## 0.1.2

Sun, 11 Oct 2026 02:44:24 GMT

### Patches

- Let the projen peer range reach 1.0.0 (filip.dupanovic@gmail.com)
- Widen the projen peer range to >=0.86.0 \<0.101.7 (filip.dupanovic@gmail.com)

## 0.1.1

Sat, 10 Oct 2026 05:05:17 GMT

### Patches

- Publish as `projen-skills`, without the `@langri-sha` scope (filip.dupanovic@gmail.com)

## 0.1.0

Sat, 10 Oct 2026 04:22:37 GMT

### Minor changes

- Declare agent skills in package.json and install them with the skills CLI (filip.dupanovic@gmail.com)
