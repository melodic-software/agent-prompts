export interface RulesVersion {
  readonly text: string;
  readonly replacedAt: number;
  /** The person restored a text or chose to keep the current one after this version was replaced. */
  readonly settled: boolean;
}

export interface RulesLoss {
  readonly version: RulesVersion;
  readonly linesBefore: number;
  readonly linesNow: number;
}

const MAX_VERSIONS = 10;
const MIN_LENGTH = 40;
const MIN_LINES = 5;

export function countLines(text: string): number {
  const trimmed = text.trim();
  return trimmed ? trimmed.split("\n").length : 0;
}

export const pluralizeLines = (count: number): string => `${count} line${count === 1 ? "" : "s"}`;

/** True when less than half of the text `before` is left in `after`. */
export function mostlyGone(before: string, after: string): boolean {
  const old = before.trim();
  if (old.length < MIN_LENGTH) return false;
  if (after.trim().length < old.length / 2) return true;
  const separator = countLines(old) < MIN_LINES ? /\s+/ : /\s*\n\s*/;
  const left = new Map<string, number>();
  for (const part of after.trim().split(separator)) left.set(part, (left.get(part) ?? 0) + 1);
  let total = 0;
  let kept = 0;
  for (const part of old.split(separator)) {
    total += part.length;
    const count = left.get(part) ?? 0;
    if (count === 0) continue;
    left.set(part, count - 1);
    kept += part.length;
  }
  return kept < total / 2;
}

function contains(longer: string, text: string): boolean {
  if (longer.length < text.length) return false;
  let start = 0;
  while (start < text.length && text[start] === longer[start]) start += 1;
  return longer.endsWith(text.slice(start));
}

/** True when `text` is what a loss left over: deleting it line by line is still the same loss. */
export function isRestOfLoss(versions: readonly RulesVersion[], text: string): boolean {
  const [version] = versions;
  if (!version || version.settled) return false;
  return text.split("\n").every((line) => version.text.includes(line.trim()));
}

export function addVersion(
  versions: readonly RulesVersion[],
  text: string,
  replacedAt: number,
): readonly RulesVersion[] {
  if (!text.trim()) return versions;
  const others = versions.filter((version) => !contains(text, version.text));
  return [{ text, replacedAt, settled: false }, ...others].slice(0, MAX_VERSIONS);
}

export const settleVersions = (versions: readonly RulesVersion[]): readonly RulesVersion[] =>
  versions.every((version) => version.settled)
    ? versions
    : versions.map((version) => ({ ...version, settled: true }));

export function findRulesLoss(
  versions: readonly RulesVersion[],
  current: string,
): RulesLoss | null {
  const [version] = versions;
  if (!version || version.settled || !mostlyGone(version.text, current)) return null;
  return { version, linesBefore: countLines(version.text), linesNow: countLines(current) };
}
