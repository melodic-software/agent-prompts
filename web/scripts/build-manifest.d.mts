import type { Manifest } from "../src/domain/types.ts";

export interface LoadManifestOptions {
  readonly includeGitDates?: boolean;
}

export function loadManifestFromRepo(
  targetRepoDir: string,
  options?: LoadManifestOptions,
): Manifest;
