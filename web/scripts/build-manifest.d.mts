import type { Manifest } from "../src/domain/types.ts";

export interface LoadManifestOptions {
  readonly includeGitDates?: boolean;
  readonly preferEnvRepo?: boolean;
}

export function loadManifestFromRepo(
  targetRepoDir: string,
  options?: LoadManifestOptions,
): Manifest;
