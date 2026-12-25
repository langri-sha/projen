import { type SemVer, gt, minVersion, validRange } from 'semver'

import { NODE_VERSION } from './node-version.js'

/**
 * The lowest release `minNodeVersion` allows, unless it is an alias or has no
 * lower bound.
 */
export const getNodeFloor = (minNodeVersion?: string): SemVer | undefined => {
  const floor =
    minNodeVersion && validRange(minNodeVersion)
      ? minVersion(minNodeVersion)
      : undefined

  return floor?.major ? floor : undefined
}

/**
 * The Node.js release a project develops and tests on: the preset's, or the
 * lowest one its `minNodeVersion` allows when that is newer.
 */
export const getToolingNodeVersion = (minNodeVersion?: string): string => {
  const floor = getNodeFloor(minNodeVersion)

  return floor && gt(floor, NODE_VERSION) ? floor.version : NODE_VERSION
}
