import {
  addVersion,
  isRestOfLoss,
  mostlyGone,
  type RulesVersion,
  settleVersions,
} from "../domain/ownRules.ts";
import { isRecord } from "./storage.ts";
import { createStoredValue } from "./storedValue.ts";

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

function readVersions(raw: unknown): Versions {
  if (!Array.isArray(raw)) return [];
  return raw
    .filter(isRecord)
    .flatMap(({ text, replacedAt, settled }) =>
      typeof text === "string" && typeof replacedAt === "number"
        ? [{ text, replacedAt, settled: settled === true }]
        : [],
    );
}

const hasText = (versions: Versions, text: string): boolean =>
  versions.some((version) => version.text === text);

export function createRulesHistory(initial: string): RulesHistory {
  const stored = createStoredValue(VERSIONS_KEY, readVersions);
  let runStart = initial;
  let longest = initial;
  let lastEditAt = 0;

  function keep(text: string): void {
    const at = Date.now();
    stored.change((versions) => addVersion(versions, text, at));
  }

  function makeRoom(): boolean {
    const all = stored.refresh();
    const complete = (versions: Versions) => [
      ...versions,
      ...all.filter(({ text }) => !hasText(versions, text)),
    ];
    let count = Math.min(stored.getSaved().length - 1, all.length);
    while (count >= 0 && !stored.saveLess(all.slice(0, count), complete)) count -= 1;
    return count >= 0;
  }

  function restart(text: string): void {
    runStart = text;
    longest = text;
  }

  return {
    getVersions: stored.get,
    has: (text) => hasText(stored.get(), text),
    keep,
    settle: () => void stored.change(settleVersions),
    restart,
    noteEdit: (before, after) => {
      if (Date.now() - lastEditAt > RUN_GAP_MS) {
        runStart = before;
        if (before.length >= longest.length) longest = before;
      }
      lastEditAt = Date.now();
      const lost = [before, runStart, longest].find(
        (text) => mostlyGone(text, after) && !isRestOfLoss(stored.get(), text),
      );
      if (lost === undefined) return null;
      keep(lost);
      restart(after);
      return lost;
    },
    refresh: () => void stored.refresh(),
    makeRoom,
  };
}
