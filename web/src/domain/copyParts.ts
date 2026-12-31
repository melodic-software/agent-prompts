import { pluralizeCards } from "./cards.ts";
import type { ListFormat } from "./copyChoice.ts";
import { FORMAT_LABELS, LIST_FORMAT_LABELS } from "./copyFormats.ts";
import { pluralizeLists } from "./effectiveSettings.ts";
import { getLifecycleStageSpec } from "./lifecycleStages.ts";
import { pluralizeLines } from "./ownRules.ts";
import { describePermission, isReadingMode } from "./permission.ts";
import type { DeliveryMode, EffectiveSettings, PromptSettings } from "./types.ts";

interface ValuePart {
  readonly name: string;
  readonly value: string;
}

interface NamedItem {
  readonly slug: string;
  readonly title: string;
}

export interface ListItem extends NamedItem {
  /** How many of its terms go along; null: the whole list. */
  readonly terms: number | null;
}

/** One thing that a copied text holds, or that it leaves out although a person could expect it. */
export type CopyPart =
  | { readonly kind: "prompt"; readonly title: string | null }
  | {
      readonly kind: "permission";
      /** null: the text has no delivery mode, as in the task text of most prompts. */
      readonly mode: DeliveryMode | null;
      readonly outputMode: string | null;
    }
  | { readonly kind: "missing"; readonly names: readonly string[] }
  | { readonly kind: "values"; readonly changed: readonly ValuePart[] }
  | { readonly kind: "task"; readonly text: string }
  | { readonly kind: "cards"; readonly items: readonly NamedItem[] }
  | { readonly kind: "lists"; readonly items: readonly ListItem[] }
  | { readonly kind: "list-format"; readonly format: ListFormat }
  | { readonly kind: "terms"; readonly title: string; readonly count: number }
  | { readonly kind: "terms-shape"; readonly words: readonly string[] }
  | { readonly kind: "stage"; readonly flow: string; readonly stage: string }
  | { readonly kind: "assignment" }
  | { readonly kind: "document"; readonly title: string }
  | {
      readonly kind: "setting";
      readonly name: keyof PromptSettings;
      readonly words: string;
    }
  | { readonly kind: "profile"; readonly name: string }
  | { readonly kind: "overrides"; readonly included: boolean }
  | { readonly kind: "left-on-page"; readonly what: readonly string[] }
  | {
      readonly kind: "own-rules";
      readonly included: boolean;
      readonly lines: number;
    };

const capitalize = (word: string): string => word.charAt(0).toUpperCase() + word.slice(1);

/** The name of a value or a code as a person reads it: MAX_PAGE_SIZE is "Max page size". */
export const readableName = (code: string): string =>
  capitalize(code.toLowerCase().replaceAll(/[_-]+/g, " ").trim());

const readableAgent = (slug: string): string => slug.split("-").map(capitalize).join(" ");

/** A new setting without words here does not compile. null: another part names it. */
export const SETTING_WORDS: Readonly<
  Record<keyof PromptSettings, ((settings: EffectiveSettings) => string) | null>
> = {
  deliveryMode: null,
  outputMode: ({ outputMode }) => FORMAT_LABELS[outputMode],
  contextLoading: ({ contextLoading }) =>
    contextLoading === "exhaustive" ? "All rules read first" : "Rules read as needed",
  scope: ({ scope }) => (scope.trim() ? `Scope: ${shorten(scope)}` : "No scope"),
  harness: ({ harness }) =>
    harness === "auto" ? "Any coding agent" : `Coding agent ${readableAgent(harness)}`,
  lifecycleStage: ({ lifecycleStage }) =>
    ({ auto: "Any stage of the work", custom: "Own choice of rule files" })[
      lifecycleStage as string
    ] ?? `Stage ${getLifecycleStageSpec(lifecycleStage).shortLabel}`,
  customRuleRefs: ({ customRuleRefs }) =>
    `${customRuleRefs.length} rule file${customRuleRefs.length === 1 ? "" : "s"}`,
  wrapperOn: ({ wrapperOn }) =>
    wrapperOn ? "With the operating rules" : "Operating rules left out",
  refPin: ({ refPin }) => (refPin === "sha" ? "Version as on this page" : "Newest version"),
};

const SHORT_LENGTH = 28;

export const countWords = (text: string): number =>
  text.split(/\s+/).filter((word) => word !== "").length;

function shorten(text: string): string {
  const line = text.trim().replaceAll(/\s+/g, " ");
  return line.length <= SHORT_LENGTH ? line : `${line.slice(0, SHORT_LENGTH).trimEnd()}…`;
}

export const pluralizeTerms = (count: number): string => `${count} term${count === 1 ? "" : "s"}`;

const pluralizeValues = (count: number): string => `${count} value${count === 1 ? "" : "s"}`;

export const describeValue = ({ name, value }: ValuePart): string =>
  `${readableName(name)}: ${shorten(value) || "empty"}`;

export const describeList = ({ title, terms }: ListItem): string =>
  terms === null ? `${title} list` : `${title}, ${pluralizeTerms(terms)}`;

export function describeMissing(names: readonly string[]): string {
  const [first = "", ...others] = names.map(readableName);
  const all = [first, ...others.map((name) => name.toLowerCase())];
  const last = all.pop() ?? "";
  return all.length > 0 ? `${all.join(", ")} and ${last} are missing` : `${last} is missing`;
}

function describePermissionPart(mode: DeliveryMode | null, outputMode: string | null): string {
  if (mode) return describePermission(mode);
  if (outputMode === null) return "No permission in the text";
  return isReadingMode(outputMode) ? "Read only" : `Output mode: ${outputMode}`;
}

type PartOf<Kind extends CopyPart["kind"]> = Extract<CopyPart, { readonly kind: Kind }>;

/** What there is for each kind of part; a new kind without an entry does not compile. */
export type ForEachPart<Result, Options extends readonly unknown[] = []> = {
  readonly [Kind in CopyPart["kind"]]: (part: PartOf<Kind>, ...options: Options) => Result;
};

const WORDS: ForEachPart<string, [short: boolean]> = {
  prompt: ({ title }) => title ?? "Without a prompt",
  permission: ({ mode, outputMode }) => describePermissionPart(mode, outputMode),
  missing: ({ names }, short) => (short ? `${names.length} missing` : describeMissing(names)),
  values: ({ changed }, short) => {
    if (changed.length === 0) return "values unchanged";
    return short ? pluralizeValues(changed.length) : changed.map(describeValue).join(", ");
  },
  task: ({ text }, short) => (short ? "task" : `Task: ${shorten(text)}`),
  cards: ({ items }, short) => {
    if (items.length === 0) return "no cards";
    return short ? pluralizeCards(items.length) : items.map(({ title }) => title).join(", ");
  },
  lists: ({ items }, short) => {
    if (items.length === 0) return "no lists";
    return short ? pluralizeLists(items.length) : items.map(describeList).join(", ");
  },
  "list-format": ({ format }) => LIST_FORMAT_LABELS[format],
  terms: ({ title, count }) => `${title}, ${pluralizeTerms(count)}`,
  "terms-shape": ({ words }) => words.join(", "),
  stage: ({ flow, stage }) => `${flow}, stage ${stage}`,
  assignment: () => "Assignment",
  document: ({ title }) => title,
  setting: ({ words }) => words,
  profile: ({ name }) => `Profile ${name}`,
  overrides: ({ included }) =>
    included ? "rules of the profile" : "Rules of the profile left out",
  "left-on-page": ({ what }) => `left on its page: ${what.join(", ")}`,
  "own-rules": ({ included, lines }, short) => {
    if (!included) return "Your rules left out";
    return short ? "your rules" : `Your rules, ${pluralizeLines(lines)}`;
  },
};

/** The words of one part. `short` counts what it would otherwise name. */
export const describePart = (part: CopyPart, short = false): string =>
  (WORDS[part.kind] as (part: CopyPart, short: boolean) => string)(part, short);

const says = (part: CopyPart, short: boolean): boolean =>
  !(short && part.kind === "values" && part.changed.length === 0) &&
  !(part.kind === "prompt" && part.title === null);

const isContent = ({ kind }: CopyPart): boolean => kind !== "list-format" && kind !== "terms-shape";

function describeSingle(parts: readonly CopyPart[]): string | null {
  const isHeld = (part: CopyPart) => part.kind !== "own-rules" || part.included;
  const [only, ...others] = parts.filter(
    (part) => says(part, false) && isContent(part) && isHeld(part),
  );
  if (!only || others.length > 0) return null;
  if (only.kind === "cards" && only.items.length === 1) return `${describePart(only)}, card`;
  const isSingle = ["lists", "terms", "document", "own-rules"].includes(only.kind);
  const counts = only.kind === "lists" && only.items.length > 1;
  return isSingle && !counts ? describePart(only) : null;
}

/** What a copy holds, in one sentence without its full stop. */
export function describeParts(parts: readonly CopyPart[], short = false): string {
  const single = describeSingle(parts);
  if (single) {
    const form = parts.filter((part) => !isContent(part)).map((part) => describePart(part));
    return [single, ...form, "nothing else"].join(", ");
  }
  const { length } = parts.filter(({ kind }) => kind === "prompt");
  const withoutPrompt = length > 0 && parts.every((part) => part.kind !== "prompt" || !part.title);
  const words = parts.filter((part) => says(part, short)).map((part) => describePart(part, short));
  return [...(withoutPrompt ? ["Without a prompt"] : []), ...words].join(", ");
}

/** The missing values of a copy, or null when it holds all of them. */
export function findMissing(parts: readonly CopyPart[]): string | null {
  const missing = parts.find((part) => part.kind === "missing");
  return missing ? describeMissing(missing.names) : null;
}

export const mayMergeWithoutAsking = (parts: readonly CopyPart[]): boolean =>
  parts.some((part) => part.kind === "permission" && part.mode === "end-to-end");
