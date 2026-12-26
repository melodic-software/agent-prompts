import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { loadManifestFromRepo } from "../../web/scripts/build-manifest.mjs";
import type { Manifest } from "../../web/src/domain/types.ts";
import { REPO_SENTINEL_FILE } from "./constants.ts";
import { runtimeError } from "./errors.ts";

const CLI_SRC_DIR = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_REPO_DIR = path.resolve(CLI_SRC_DIR, "../..");

function resolveRepoDir(explicitRepoPath: string | null, cwd: string): string {
  const candidate = explicitRepoPath ? path.resolve(cwd, explicitRepoPath) : DEFAULT_REPO_DIR;
  const sentinelPath = path.join(candidate, REPO_SENTINEL_FILE);
  if (!fs.existsSync(sentinelPath)) {
    throw runtimeError(
      `Invalid prompt repository at "${candidate}": missing ${REPO_SENTINEL_FILE}. Pass --repo <path> pointing to a checkout.`,
    );
  }
  return candidate;
}

export function loadCatalog(explicitRepoPath: string | null, cwd: string): Manifest {
  const repoDir = resolveRepoDir(explicitRepoPath, cwd);
  try {
    return loadManifestFromRepo(repoDir, { includeGitDates: false });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw runtimeError(`Failed to load catalog from "${repoDir}": ${detail}`);
  }
}
