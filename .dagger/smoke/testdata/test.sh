#!/usr/bin/env bash
set -euo pipefail

here=$(cd "$(dirname "$0")" && pwd)
module=$(dirname "$here")
repo=$(cd "$module/../.." && pwd)
scratch=$(mktemp -d)
trap 'rm -rf "$scratch"' EXIT

fixture() {
  local dir=$scratch/$1
  mkdir -p "$dir/modules/smoke"
  cp -r "$here/workspace/." "$dir/"
  git -C "$dir" init --quiet
  cp "$module/main.dang" "$module/run.mjs" "$module/api-diff.mjs" "$module/dts-diff.mjs" "$module/dagger-module.toml" "$dir/modules/smoke/"
  printf '[modules.smoke]\nsource = "modules/smoke"\n' >"$dir/dagger.toml"
}

edit() {
  local name=$1 path=$2
  printf '%s\n' "$3" >"$scratch/$name/$path"
}

smoke() {
  (cd "$scratch/$1" && dagger check smoke:smoke >"$scratch/$1.log" 2>&1)
}

documented() {
  (cd "$scratch/$1" && dagger check smoke:api-docs >"$scratch/$1.log" 2>&1)
}

passes() {
  echo "== $1: smoke passes"
  smoke "$1"
}

fails() {
  local name=$1 reason=$2
  echo "== $name: smoke fails on $reason"
  if smoke "$name"; then
    echo "smoke passed" >&2
    return 1
  fi
  grep -q "$reason" "$scratch/$name.log" || {
    echo "no $reason in the log" >&2
    return 1
  }
}

fixture good
passes good

fixture extensionless
edit extensionless packages/good/src/index.js "export * from './greeting'"
fails extensionless 'ERR_MODULE_NOT_FOUND'
grep -q 'fail their smoke test' "$scratch/extensionless.log"

fixture empty
edit empty packages/good/src/index.js 'export {}'
edit empty packages/good/smoke.mjs "import 'good'"
fails empty 'good: exports nothing'

fixture unsmoked
rm "$scratch/unsmoked/packages/good/smoke.mjs"
passes unsmoked

fixture unscripted
rm "$scratch/unscripted/packages/good/smoke.mjs"
edit unscripted packages/good/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('.jsii', JSON.stringify({ name: 'good', types: {} }))"
fails unscripted 'good: has no smoke.mjs'

fixture unexported
edit unexported packages/good/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('.jsii', JSON.stringify({ name: 'good', types: { 'good.Greeter': { kind: 'class' }, 'good.Options': { kind: 'interface' } } }))"
fails unexported 'good: does not export Greeter$'

compressed() {
  local name=$1 listed=$2
  fixture "$name"
  edit "$name" packages/good/src/greeter.js "export class Greeter {
  static [Symbol.for('jsii.rtti')] = { fqn: 'good.Greeter', version: '1.0.0' }
}"
  edit "$name" packages/good/src/index.js "export * from './greeter.js'
export * from './greeting.js'"
  edit "$name" packages/good/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
import { gzipSync } from 'node:zlib'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('.jsii', JSON.stringify({ schema: 'jsii/file-redirect', compression: 'gzip', filename: '.jsii.gz' }))
writeFileSync('.jsii.gz', gzipSync(JSON.stringify({ name: 'good', types: { 'good.$listed': { kind: 'class' } } })))"
}

compressed compressed Greeter
passes compressed

compressed compressed-unexported Missing
fails compressed-unexported 'good: does not export Missing$'

fixture missing-rtti
edit missing-rtti packages/good/src/greeter.js "class Base {
  static [Symbol.for('jsii.rtti')] = { fqn: 'good.Base', version: '1.0.0' }
}
export class Greeter extends Base {}"
edit missing-rtti packages/good/src/index.js "export * from './greeter.js'
export * from './greeting.js'"
edit missing-rtti packages/good/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('.jsii', JSON.stringify({ name: 'good', types: { 'good.Greeter': { kind: 'class' } } }))"
fails missing-rtti 'good: missing jsii RTTI for good\.Greeter$'

fixture workspace-range
mkdir -p "$scratch/workspace-range/packages/sibling"
edit workspace-range packages/sibling/package.json '{"name": "sibling", "version": "1.0.0", "type": "module", "main": "index.js"}'
edit workspace-range packages/sibling/index.js 'export const sibling = true'
edit workspace-range packages/good/package.json '{"name": "good", "version": "1.0.0", "type": "module", "main": "dist/index.js", "dependencies": {"sibling": "workspace:*"}, "scripts": {"prepublishOnly": "node build.js"}}'
edit workspace-range packages/good/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('.jsii', JSON.stringify({ name: 'good', dependencies: { sibling: 'workspace:*' }, types: {} }))"
(cd "$scratch/workspace-range" && pnpm install --lockfile-only --silent)
fails workspace-range 'good: ships mismatched dependency ranges in \.jsii: sibling@workspace:\* (package\.json has 1\.0\.0)$'

fixture unshipped
edit unshipped packages/good/package.json '{"name": "good", "version": "1.0.0", "type": "module", "main": "dist/index.js", "jsii": {}, "scripts": {"prepublishOnly": "node build.js"}}'
edit unshipped packages/good/.npmignore '.jsii'
edit unshipped packages/good/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('.jsii', JSON.stringify({ name: 'good', types: {} }))"
fails unshipped 'good: ships no assembly'

downstream_fixture() {
  local name=$1
  local jsii_version
  jsii_version=$(node -p "require('$repo/packages/projen-project/package.json').devDependencies.jsii")
  fixture "$name"
  mkdir -p "$scratch/$name/packages/project/src"
  edit "$name" packages/project/package.json "{\"name\": \"@langri-sha/projen-project\", \"version\": \"1.0.0\", \"type\": \"module\", \"main\": \"dist/index.js\", \"types\": \"dist/index.d.ts\", \"devDependencies\": {\"jsii\": \"$jsii_version\"}, \"jsii\": {}, \"scripts\": {\"prepublishOnly\": \"node build.js\"}}"
  edit "$name" packages/project/src/index.js "export class Project {
  static [Symbol.for('jsii.rtti')] = { fqn: '@langri-sha/projen-project.Project', version: '1.0.0' }
}"
  edit "$name" packages/project/smoke.mjs "import { Project } from '@langri-sha/projen-project'
if (typeof Project !== 'function') throw new Error('missing Project')"
  edit "$name" packages/project/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('.jsii', JSON.stringify({
  schema: 'jsii/0.10.0',
  name: '@langri-sha/projen-project',
  version: '1.0.0',
  description: 'Fixture',
  license: 'MIT',
  homepage: 'https://example.com',
  author: { name: 'Test', roles: ['author'] },
  repository: { type: 'git', url: 'https://example.com/test.git' },
  jsiiVersion: '$jsii_version',
  fingerprint: 'fixture',
  targets: { js: { npm: '@langri-sha/projen-project' } },
  types: {
    '@langri-sha/projen-project.Project': {
      assembly: '@langri-sha/projen-project',
      fqn: '@langri-sha/projen-project.Project',
      kind: 'class',
      name: 'Project',
    },
  },
}))"
  (cd "$scratch/$name" && pnpm install --lockfile-only --silent)
}

downstream_fixture downstream-broken
fails downstream-broken '@langri-sha/projen-project: downstream jsii compile failed:'

downstream_fixture downstream-isolated
edit downstream-isolated packages/good/src/greeting.js "import 'typescript'
export const greeting = 'hello'"
fails downstream-isolated "Cannot find package 'typescript'"

writes_docs() {
  local name=$1 committed=$2
  fixture "$name"
  edit "$name" packages/good/package.json '{"name": "good", "version": "1.0.0", "type": "module", "main": "dist/index.js", "scripts": {"prepublishOnly": "node build.js"}}'
  edit "$name" packages/good/build.js "import { cpSync, rmSync, writeFileSync } from 'node:fs'
rmSync('dist', { recursive: true, force: true })
cpSync('src', 'dist', { recursive: true })
writeFileSync('API.md', '# API\n')"
  if [ -n "$committed" ]; then
    edit "$name" packages/good/API.md "$committed"
  fi
}

writes_docs fresh-docs '# API'
echo "== fresh-docs: api-docs passes"
documented fresh-docs

writes_docs stale-docs '# Old API'
echo "== stale-docs: api-docs fails on the difference"
if documented stale-docs; then
  echo "api-docs passed" >&2
  exit 1
fi
grep -q -- '+# API$' "$scratch/stale-docs.log" || {
  echo "no difference in the log" >&2
  exit 1
}
grep -q 'packages/good/API.md is stale: run dagger generate smoke/generate-api-docs, or pnpm --dir packages/good run prepublishOnly, and commit packages/good/API.md' "$scratch/stale-docs.log" || {
  echo "no hint in the log" >&2
  exit 1
}

writes_docs uncommitted-docs ''
echo "== uncommitted-docs: api-docs fails on the missing copy"
if documented uncommitted-docs; then
  echo "api-docs passed" >&2
  exit 1
fi
grep -q 'packages/good/API.md is stale' "$scratch/uncommitted-docs.log" || {
  echo "no hint in the log" >&2
  exit 1
}

generated() {
  (cd "$scratch/$1" && dagger generate -y --require-load smoke/generate-api-docs >"$scratch/$1.log" 2>&1)
}

writes_docs regenerated-docs '# Old API'
echo "== regenerated-docs: the generator replaces a stale API.md"
generated regenerated-docs
[ "$(cat "$scratch/regenerated-docs/packages/good/API.md")" = '# API' ] || {
  echo "API.md was not regenerated" >&2
  exit 1
}
documented regenerated-docs

writes_docs created-docs ''
echo "== created-docs: the generator writes an API.md that was never committed"
generated created-docs
[ "$(cat "$scratch/created-docs/packages/good/API.md")" = '# API' ] || {
  echo "API.md was not created" >&2
  exit 1
}
[ ! -e "$scratch/created-docs/packages/good/dist" ] || {
  echo "the generator wrote more than API.md" >&2
  exit 1
}
documented created-docs

release=$scratch/release
mkdir -p "$release"
(cd "$release" && npm pack projen-readme@0.1.17 --silent >/dev/null && tar -xzf ./*.tgz)

api_workspace() {
  local name=$1 package=${2:-projen-readme} version=${3:-0.1.17}
  local dir=$scratch/$name
  mkdir -p "$dir/packages/readme/node_modules" "$dir/scripts" "$dir/change"
  printf '{"name": "fixture", "private": true}\n' >"$dir/package.json"
  printf 'packages:\n  - packages/*\n' >"$dir/pnpm-workspace.yaml"
  node -e "
    const fs = require('node:fs')
    const manifest = JSON.parse(fs.readFileSync('$release/package/package.json', 'utf8'))
    fs.writeFileSync('$dir/packages/readme/package.json', JSON.stringify({ ...manifest, name: '$package', version: '$version' }))
  "
  sed "s|projen-readme|$package|g" "$release/package/.jsii" >"$dir/packages/readme/.jsii"
  cp -r "$release/package/dist" "$dir/packages/readme/dist"
  cp "$repo/scripts/inline-manifest.mjs" "$dir/scripts/"
  ln -s "$repo/node_modules" "$dir/node_modules"
  for dependency in projen constructs; do
    ln -s "$(readlink -f "$repo/packages/projen-readme/node_modules/$dependency")" "$dir/packages/readme/node_modules/$dependency"
  done
}

removes_property() {
  node -e "
    const fs = require('node:fs')
    const file = '$scratch/$1/packages/readme/.jsii'
    const assembly = JSON.parse(fs.readFileSync(file, 'utf8'))
    assembly.types['projen-readme.ReadmeFileOptions'].properties = []
    fs.writeFileSync(file, JSON.stringify(assembly))
  "
}

changes() {
  mkdir -p "$scratch/$1/change"
  printf '{"type": "%s", "comment": "Change", "packageName": "projen-readme"}\n' "$2" >"$scratch/$1/change/projen-readme-$2.json"
}

grouped_changes() {
  mkdir -p "$scratch/$1/change"
  printf '{"changes": [{"type": "minor", "comment": "Change", "packageName": "projen-other"}, {"type": "%s", "comment": "Change", "packageName": "projen-readme"}]}\n' "$2" >"$scratch/$1/change/grouped-$2.json"
}

with_dependent() {
  local name=$1 version=${2:-0.3.0} group=${3:-dependencies} extra=${4:-}
  mkdir -p "$scratch/$name/packages/dependent"
  printf '{"name": "smoke-fixture-dependent", "version": "%s", "%s": {"projen-readme": "workspace:*"}%s}\n' "$version" "$group" "$extra" >"$scratch/$name/packages/dependent/package.json"
}

change_file() {
  mkdir -p "$scratch/$1/change"
  printf '%s\n' "$3" >"$scratch/$1/change/$2.json"
}

readme_change() {
  printf '{"type": "%s", "comment": "Change", "packageName": "projen-readme", "dependentChangeType": "%s"}' "$1" "$2"
}

dependent_change() {
  printf '{"type": "%s", "comment": "Change", "packageName": "smoke-fixture-dependent"}' "$1"
}

api_diff() {
  (cd "$scratch/$1" && env ${registry:+npm_config_registry=$registry} API_DIFF_RETRY_DELAY=0 npm_config_fetch_retries=0 JSII_SILENCE_WARNING_UNTESTED_NODE_VERSION=1 node "$module/api-diff.mjs" >"$scratch/$1.log" 2>&1)
}

api_passes() {
  echo "== $1: api-breaks passes"
  api_diff "$1" || {
    cat "$scratch/$1.log" >&2
    return 1
  }
}

api_fails() {
  local name=$1 reason=$2
  echo "== $name: api-breaks fails on $reason"
  if api_diff "$name"; then
    echo "api-breaks passed" >&2
    return 1
  fi
  grep -q -- "$reason" "$scratch/$name.log" || {
    echo "no $reason in the log" >&2
    return 1
  }
}

api_workspace compatible
api_passes compatible

api_workspace unmarked-break
removes_property unmarked-break
api_fails unmarked-break 'projen-readme: PROP projen-readme.ReadmeFileOptions.filename: has been removed.*Add a minor change file: pnpm change'

api_workspace patched-break
removes_property patched-break
changes patched-break patch
api_fails patched-break 'Add a minor change file: pnpm change'

api_workspace minor-break
removes_property minor-break
changes minor-break minor
api_passes minor-break

dts_breaks_type() {
  node -e "
    const fs = require('node:fs')
    const file = '$scratch/$1/packages/readme/dist/index.d.ts'
    fs.writeFileSync(file, fs.readFileSync(file, 'utf8').replace('readonly filename?: string;', 'readonly filename: string;'))
  "
}

api_workspace dts-unmarked-break
dts_breaks_type dts-unmarked-break
api_fails dts-unmarked-break "projen-readme: ReadmeFileOptions:.*'filename'.*Add a minor change file: pnpm change"

api_workspace dts-patched-break
dts_breaks_type dts-patched-break
changes dts-patched-break patch
api_fails dts-patched-break 'Add a minor change file: pnpm change'

api_workspace dts-minor-break
dts_breaks_type dts-minor-break
changes dts-minor-break minor
api_passes dts-minor-break

api_workspace grouped-minor-break
removes_property grouped-minor-break
grouped_changes grouped-minor-break minor
api_passes grouped-minor-break

api_workspace grouped-patched-break
removes_property grouped-patched-break
grouped_changes grouped-patched-break patch
api_fails grouped-patched-break 'Add a minor change file: pnpm change'

api_workspace compatible-with-dependent
with_dependent compatible-with-dependent
api_passes compatible-with-dependent

api_workspace uncovered-dependent
removes_property uncovered-dependent
with_dependent uncovered-dependent
api_fails uncovered-dependent 'projen-readme: PROP projen-readme.ReadmeFileOptions.filename: has been removed. Add a minor change file that releases smoke-fixture-dependent as minor: pnpm exec beachball change --package projen-readme --dependent-change-type minor$'

api_workspace patched-dependent
removes_property patched-dependent
with_dependent patched-dependent
change_file patched-dependent readme "$(readme_change minor patch)"
change_file patched-dependent dependent "$(dependent_change patch)"
api_fails patched-dependent 'has been removed. Release smoke-fixture-dependent as minor too: pnpm exec beachball change --package projen-readme --dependent-change-type minor$'

api_workspace unset-dependent-type
removes_property unset-dependent-type
with_dependent unset-dependent-type
changes unset-dependent-type minor
api_fails unset-dependent-type 'Release smoke-fixture-dependent as minor too'

api_workspace dependent-with-own-minor
removes_property dependent-with-own-minor
with_dependent dependent-with-own-minor
changes dependent-with-own-minor minor
change_file dependent-with-own-minor dependent "$(dependent_change minor)"
api_passes dependent-with-own-minor

api_workspace dependent-with-own-major
removes_property dependent-with-own-major
with_dependent dependent-with-own-major
changes dependent-with-own-major minor
change_file dependent-with-own-major dependent "$(dependent_change major)"
api_passes dependent-with-own-major

api_workspace dependent-released-by-sibling
removes_property dependent-released-by-sibling
with_dependent dependent-released-by-sibling
change_file dependent-released-by-sibling readme "$(readme_change minor minor)"
api_passes dependent-released-by-sibling

api_workspace dependent-released-by-grouped-sibling
removes_property dependent-released-by-grouped-sibling
with_dependent dependent-released-by-grouped-sibling
change_file dependent-released-by-grouped-sibling grouped "{\"changes\": [$(dependent_change patch), $(readme_change minor minor)]}"
api_passes dependent-released-by-grouped-sibling

api_workspace dependent-with-own-minor-in-group
removes_property dependent-with-own-minor-in-group
with_dependent dependent-with-own-minor-in-group
change_file dependent-with-own-minor-in-group grouped "{\"changes\": [$(dependent_change minor), $(readme_change minor patch)]}"
api_passes dependent-with-own-minor-in-group

api_workspace dependent-patched-in-group
removes_property dependent-patched-in-group
with_dependent dependent-patched-in-group
change_file dependent-patched-in-group grouped "{\"changes\": [$(dependent_change patch), $(readme_change minor patch)]}"
api_fails dependent-patched-in-group 'Release smoke-fixture-dependent as minor too'

api_workspace peer-dependent
removes_property peer-dependent
with_dependent peer-dependent 0.3.0 peerDependencies
changes peer-dependent minor
api_fails peer-dependent 'Release smoke-fixture-dependent as minor too'

api_workspace optional-dependent
removes_property optional-dependent
with_dependent optional-dependent 0.3.0 optionalDependencies
changes optional-dependent minor
api_fails optional-dependent 'Release smoke-fixture-dependent as minor too'

api_workspace dev-dependent
removes_property dev-dependent
with_dependent dev-dependent 0.3.0 devDependencies
changes dev-dependent minor
api_passes dev-dependent

api_workspace private-dependent
removes_property private-dependent
with_dependent private-dependent 0.3.0 dependencies ', "private": true'
changes private-dependent minor
api_passes private-dependent

api_workspace stable-dependent
removes_property stable-dependent
with_dependent stable-dependent 1.2.0
change_file stable-dependent readme "$(readme_change minor minor)"
change_file stable-dependent dependent "$(dependent_change minor)"
api_fails stable-dependent 'Release smoke-fixture-dependent as major too: pnpm exec beachball change --package projen-readme --dependent-change-type major$'

api_workspace stable-dependent-with-major
removes_property stable-dependent-with-major
with_dependent stable-dependent-with-major 1.2.0
change_file stable-dependent-with-major readme "$(readme_change minor major)"
api_passes stable-dependent-with-major

api_workspace unbuilt-dependent-released-by-sibling
removes_property unbuilt-dependent-released-by-sibling
with_dependent unbuilt-dependent-released-by-sibling 0.3.0 dependencies ', "jsii": {}'
change_file unbuilt-dependent-released-by-sibling readme "$(readme_change minor minor)"
api_fails unbuilt-dependent-released-by-sibling 'smoke-fixture-dependent: has a jsii configuration but no .jsii'

api_workspace malformed-grouped-change
printf '{"changes": [null]}\n' >"$scratch/malformed-grouped-change/change/grouped.json"
api_fails malformed-grouped-change 'change/grouped.json: has an entry that is not a change'

api_workspace unreachable-registry
registry=http://127.0.0.1:9 api_fails unreachable-registry 'the registry did not answer'

lagging_npm() {
  local dir=$scratch/$1/npm
  mkdir -p "$dir"
  cat >"$dir/npm" <<SH
#!/bin/sh
echo "\$1" >>"$dir/\$1.calls"
if [ "\$(wc -l <"$dir/\$1.calls")" -le $2 ]; then
  if [ "\$1" = view ]; then
    echo '${3:-[]}'
    exit 0
  fi
  echo 'npm error code ${4:-ETARGET}' >&2
  exit 1
fi
exec "$(command -v npm)" "\$@"
SH
  chmod +x "$dir/npm"
  PATH=$dir:$PATH
}

packs() {
  local count
  count=$(wc -l <"$scratch/$1/npm/pack.calls")
  [ "$count" -eq "$2" ] || {
    echo "$1 packed the release $count times, not $2" >&2
    return 1
  }
}

api_workspace unreleased-version projen-readme 0.0.1
(lagging_npm unreleased-version 0 && api_fails unreleased-version 'projen-readme@0.0.1 is not among its')
packs unreleased-version 2

api_workspace late-release
(lagging_npm late-release 10 '["0.0.1"]' && api_passes late-release)
packs late-release 11

api_workspace stale-packument
(lagging_npm stale-packument 10 '["0.0.1", "0.1.17"]' && api_passes stale-packument)
packs stale-packument 11

api_workspace corrupt-release
(lagging_npm corrupt-release 10 '["0.1.17"]' EINTEGRITY && api_fails corrupt-release 'projen-readme@0.1.17 cannot be used (npm error code EINTEGRITY)')
packs corrupt-release 2

api_workspace unassembled projen-readme 0.1.16
(lagging_npm unassembled 0 && api_fails unassembled 'projen-readme@0.1.16 ships no .jsii')
packs unassembled 2

api_workspace never-published @langri-sha/smoke-fixture-never-published 1.0.0
api_passes never-published

api_workspace staged-only @langri-sha/smoke-fixture-never-published 0.0.0-stage
api_passes staged-only

api_workspace unbuilt
rm "$scratch/unbuilt/packages/readme/.jsii"
api_fails unbuilt 'projen-readme: has a jsii configuration but no .jsii'

api_workspace undistributed
rm -r "$scratch/undistributed/packages/readme/dist"
api_fails undistributed 'projen-readme: has a jsii configuration but no dist/index.js'

api_workspace sibling-dependency
sibling=$scratch/sibling-dependency/packages/constructs
mkdir -p "$sibling"
constructs=$(readlink -f "$repo/packages/projen-readme/node_modules/constructs")
cp -r "$constructs/lib" "$sibling/dist"
cp "$constructs/.jsii" "$sibling/.jsii"
node -e "
  const fs = require('node:fs')
  const manifest = JSON.parse(fs.readFileSync('$constructs/package.json', 'utf8'))
  fs.writeFileSync('$sibling/package.json', JSON.stringify({ ...manifest, main: 'src/index.ts', types: 'src/index.ts', publishConfig: { main: 'dist/index.js', types: 'dist/index.d.ts' } }))
"
ln -sfn "$sibling" "$scratch/sibling-dependency/packages/readme/node_modules/constructs"
api_passes sibling-dependency

api_workspace malformed-change
printf '{' >"$scratch/malformed-change/change/broken.json"
api_fails malformed-change 'change/broken.json'

project=$scratch/project-release
mkdir -p "$project"
(
  cd "$project"
  printf '{"name": "project-release", "private": true}\n' >package.json
  projen=$(node -p "require('$repo/packages/projen-project/package.json').devDependencies.projen")
  npm install --ignore-scripts --no-audit --no-fund --legacy-peer-deps @langri-sha/projen-project@0.52.0 "projen@$projen" constructs@10 >/dev/null 2>&1
)

project_workspace() {
  local name=$1 package=${2:-@langri-sha/projen-project} version=${3:-0.52.0}
  local dir=$scratch/$name
  local pkg=$dir/packages/project
  mkdir -p "$pkg" "$dir/scripts" "$dir/change"
  printf '{"name": "fixture", "private": true}\n' >"$dir/package.json"
  printf 'packages:\n  - packages/*\n' >"$dir/pnpm-workspace.yaml"
  cp -r "$project/node_modules/@langri-sha/projen-project/." "$pkg/"
  node -e "
    const fs = require('node:fs')
    const file = '$pkg/package.json'
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
    fs.writeFileSync(file, JSON.stringify({ ...manifest, name: '$package', version: '$version' }))
  "
  sed -i "s|@langri-sha/projen-project|$package|g" "$pkg/.jsii"
  mkdir "$pkg/node_modules"
  for entry in "$project"/node_modules/*; do
    ln -s "$entry" "$pkg/node_modules/$(basename "$entry")"
  done
  cp "$repo/scripts/inline-manifest.mjs" "$dir/scripts/"
  ln -s "$repo/node_modules" "$dir/node_modules"
}

edit_manifest() {
  node -e "
    const fs = require('node:fs')
    const file = '$scratch/$1/packages/project/package.json'
    const manifest = JSON.parse(fs.readFileSync(file, 'utf8'))
    $2
    fs.writeFileSync(file, JSON.stringify(manifest))
  "
}

project_changes() {
  printf '{"type": "%s", "comment": "Change", "packageName": "@langri-sha/projen-project"}\n' "$2" >"$scratch/$1/change/projen-project-$2.json"
}

project_removes_property() {
  node -e "
    const fs = require('node:fs')
    const file = '$scratch/$1/packages/project/.jsii'
    const assembly = JSON.parse(fs.readFileSync(file, 'utf8'))
    const options = assembly.types['@langri-sha/projen-project.ProjectGitHubTemplatesOptions']
    options.properties = options.properties.filter(({ name }) => name !== 'discussions')
    fs.writeFileSync(file, JSON.stringify(assembly))
  "
}

project_workspace project-compatible
api_passes project-compatible

project_workspace project-unmarked-break
project_removes_property project-unmarked-break
api_fails project-unmarked-break '@langri-sha/projen-project: PROP @langri-sha/projen-project.ProjectGitHubTemplatesOptions.discussions: has been removed.*Add a minor change file: pnpm change'

project_workspace project-minor-break
project_removes_property project-minor-break
project_changes project-minor-break minor
api_passes project-minor-break

project_workspace project-renamed-sibling-type
mkdir -p "$scratch/project-renamed-sibling-type/siblings"
cp -r "$project/node_modules/projen-babel-config" "$scratch/project-renamed-sibling-type/siblings/projen-babel-config"
rm "$scratch/project-renamed-sibling-type/packages/project/node_modules/projen-babel-config"
ln -s "$scratch/project-renamed-sibling-type/siblings/projen-babel-config" "$scratch/project-renamed-sibling-type/packages/project/node_modules/projen-babel-config"
sed -i 's/projen-babel-config\.BabelOptions/projen-babel-config.BabelSettings/g' "$scratch/project-renamed-sibling-type/siblings/projen-babel-config/.jsii" "$scratch/project-renamed-sibling-type/packages/project/.jsii"
api_fails project-renamed-sibling-type 'could not find type projen-babel-config.BabelOptions.*Add a minor change file: pnpm change'
project_changes project-renamed-sibling-type minor
api_passes project-renamed-sibling-type

project_workspace project-without-peers
edit_manifest project-without-peers 'delete manifest.peerDependencies'
api_passes project-without-peers

project_workspace project-inlined
edit_manifest project-inlined 'delete manifest.peerDependencies; delete manifest.dependencies.ramda; manifest.scripts = { prepublishOnly: "node ../../scripts/inline-dependencies.mjs build jsii" }'
api_passes project-inlined

project_workspace project-never-published @langri-sha/smoke-fixture-never-published 1.0.0
api_passes project-never-published

project_workspace project-unreleased-version @langri-sha/projen-project 0.0.1
api_fails project-unreleased-version '@langri-sha/projen-project@0.0.1 is not among its'

project_workspace project-unreachable-registry smoke-fixture-project-never-published 1.0.0
registry=http://127.0.0.1:9 api_fails project-unreachable-registry 'the registry did not answer'

broken_release() {
  local name=$1
  fixture "$name"
  mkdir -p "$scratch/$name/packages/readme" "$scratch/$name/scripts"
  cp "$repo/scripts/inline-manifest.mjs" "$scratch/$name/scripts/"
  node -e "
    const fs = require('node:fs')
    const dir = '$scratch/$name'
    const root = JSON.parse(fs.readFileSync(dir + '/package.json', 'utf8'))
    const pkg = JSON.parse(fs.readFileSync('$repo/package.json', 'utf8'))
    const pinned = pkg.devDependencies['jsii-diff']
    const tsPinned = pkg.devDependencies['typescript']
    fs.writeFileSync(dir + '/package.json', JSON.stringify({ ...root, devDependencies: { 'jsii-diff': pinned, typescript: tsPinned } }))
    const assembly = JSON.parse(fs.readFileSync('$release/package/.jsii', 'utf8'))
    const { dependencies, dependencyClosure, ...bare } = assembly
    fs.writeFileSync(dir + '/packages/readme/assembly.json', JSON.stringify({ ...bare, types: {} }))
    fs.writeFileSync(dir + '/packages/readme/package.json', JSON.stringify({
      name: 'projen-readme',
      version: '0.1.17',
      type: 'module',
      jsii: {},
      scripts: { prepublishOnly: 'node build.js' },
    }))
    fs.writeFileSync(dir + '/packages/readme/build.js', \"import { copyFileSync, mkdirSync, writeFileSync } from 'node:fs'\\nmkdirSync('dist', { recursive: true })\\nwriteFileSync('dist/index.js', '')\\ncopyFileSync('assembly.json', '.jsii')\\n\")
  "
  (cd "$scratch/$name" && pnpm install --lockfile-only --silent)
}

dagger_breaks() {
  (cd "$scratch/$1" && dagger check smoke:api-breaks >"$scratch/$1.log" 2>&1)
}

broken_release dagger-unmarked-break
echo "== dagger-unmarked-break: smoke:api-breaks fails on the removed types"
if dagger_breaks dagger-unmarked-break; then
  echo "api-breaks passed" >&2
  exit 1
fi
grep -q 'Add a minor change file: pnpm change' "$scratch/dagger-unmarked-break.log" || {
  echo "no hint in the log" >&2
  exit 1
}

broken_release dagger-minor-break
changes dagger-minor-break minor
echo "== dagger-minor-break: smoke:api-breaks passes with a pending minor"
dagger_breaks dagger-minor-break
