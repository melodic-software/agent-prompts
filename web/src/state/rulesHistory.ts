import { keepIdentity } from "../domain/changes.ts";
import {
  addVersion,
  isRestOfLoss,
  mostlyGone,
  type RulesVersion,
  settleVersions,
} from "../domain/ownRules.ts";
import { isRecord } from "./storage.ts";

export const VERSIONS_KEY = "agent_prompts_rules_versions_v1";
const RUN_GAP_MS = 5000;

type Versions = readonly RulesVersion[];

interface RulesHistory {
  readonly getVersions: () => Versions;
  readonly has: (text: string) => boolean;
  readonly keep: (text: string) => void;
  readonly settle: () => void;
  readonly restart: (text: string) => void;
  readonly noteEdit: (before: string, after: string) => string | null;
  readonly refresh: () => void;
  readonly makeRoom: () => boolean;
}

function readVersions(): Versions {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(VERSIONS_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isRecord)
      .flatMap(({ text, replacedAt, settled }) =>
        typeof text === "string" && typeof replacedAt === "number"
          ? [{ text, replacedAt, settled: settled === true }]
          : [],
      );
  } catch {
    return [];
  }
}

function writeVersions(versions: Versions): boolean {
  try {
    localStorage.setItem(VERSIONS_KEY, JSON.stringify(versions));
    return true;
  } catch {
    return false;
  }
}

/** Keeps earlier texts of the own rules. Edits in quick succession count as one, such as holding Backspace. */
export function createRulesHistory(initial: string): RulesHistory {
  let versions = readVersions();
  let storedCount = versions.length;
  let runStart = initial;
  let longest = initial;
  let lastEditAt = 0;

  const isStored = () => storedCount === versions.length;

  function change(next: (versions: Versions) => Versions): void {
    const current = isStored() ? readVersions() : versions;
    versions = next(current);
    if (versions === current || writeVersions(versions)) storedCount = versions.length;
    else storedCount = Math.min(current.length, versions.length - 1);
  }

  const keep = (text: string) => change((list) => addVersion(list, text, Date.now()));

  function restart(text: string): void {
    runStart = text;
    longest = text;
  }

  return {
    getVersions: () => versions,
    has: (text) => versions.some((version) => version.text === text),
    keep,
    settle: () => change(settleVersions),
    restart,
    noteEdit: (before, after) => {
      if (Date.now() - lastEditAt > RUN_GAP_MS) {
        runStart = before;
        if (before.length >= longest.length) longest = before;
      }
      lastEditAt = Date.now();
      const lost = [before, runStart, longest].find(
        (text) => mostlyGone(text, after) && !isRestOfLoss(versions, text),
      );
      if (lost === undefined) return null;
      keep(lost);
      restart(after);
      return lost;
    },
    refresh: () => {
      if (!isStored()) return;
      versions = keepIdentity(versions, readVersions());
      storedCount = versions.length;
    },
    makeRoom: () => {
      if (storedCount <= 0) return false;
      storedCount -= 1;
      writeVersions(versions.slice(0, storedCount));
      return true;
    },
  };
}
