import { pluralizeCards } from "./cards.ts";
import { FORMAT_LABELS, LIST_FORMAT_LABELS } from "./copyFormats.ts";
import { pluralizeLists } from "./effectiveSettings.ts";
import { getLifecycleStageSpec } from "./lifecycleStages.ts";
import { pluralizeLines } from "./ownRules.ts";
import type { DeliveryMode, EffectiveSettings, PromptSettings, VocabCopyMode } from "./types.ts";

interface ValuePart {
  readonly name: string;
  readonly value: string;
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
  | { readonly kind: "cards"; readonly titles: readonly string[] }
  | { readonly kind: "lists"; readonly titles: readonly string[] }
  | { readonly kind: "list-format"; readonly format: VocabCopyMode }
  | { readonly kind: "terms"; readonly title: string; readonly count: number }
  | { readonly kind: "terms-shape"; readonly words: readonly string[] }
  | { readonly kind: "document"; readonly title: string }
  | { readonly kind: "setting"; readonly name: keyof PromptSettings; readonly words: string }
  | { readonly kind: "profile"; readonly name: string }
  | { readonly kind: "overrides"; readonly included: boolean }
  | { readonly kind: "left-on-page"; readonly what: readonly string[] }
  | { readonly kind: "own-rules"; readonly included: boolean; readonly lines: number };

/** A new setting without words here does not compile. null: another part names it. */
export const SETTING_WORDS: Readonly<
  Record<keyof PromptSettings, ((settings: EffectiveSettings) => string) | null>
> = {
  deliveryMode: null,
  outputMode: ({ outputMode }) => FORMAT_LABELS[outputMode],
  contextLoading: ({ contextLoading }) => `context loading ${contextLoading}`,
  scope: ({ scope }) => (scope.trim() ? `scope ${shorten(scope)}` : "no scope"),
  harness: ({ harness }) => `harness ${harness}`,
  lifecycleStage: ({ lifecycleStage }) =>
    `lifecycle stage ${getLifecycleStageSpec(lifecycleStage).shortLabel}`,
  customRuleRefs: ({ customRuleRefs }) =>
    `${customRuleRefs.length} rule file${customRuleRefs.length === 1 ? "" : "s"}`,
  wrapperOn: ({ wrapperOn }) => (wrapperOn ? "universal rules" : "no universal rules"),
  refPin: ({ refPin }) => (refPin === "sha" ? "pinned version" : "latest version"),
};

const SHORT_LENGTH = 40;

export const countWords = (text: string): number =>
  text.split(/\s+/).filter((word) => word !== "").length;

function shorten(text: string): string {
  const line = text.trim().replaceAll(/\s+/g, " ");
  return line.length <= SHORT_LENGTH
    ? line
    : `${line.slice(0, SHORT_LENGTH - 10).trimEnd()}… (${line.length} characters)`;
}

const named = (count: string, titles: readonly string[], short: boolean): string =>
  short || titles.length === 0 ? count : `${count}: ${titles.join(", ")}`;

function describeValues(changed: readonly ValuePart[], short: boolean): string {
  if (changed.length === 0) return "values unchanged";
  if (short) return `${changed.length} value${changed.length === 1 ? "" : "s"} changed`;
  return changed.map(({ name, value }) => `${name} ${shorten(value) || "empty"}`).join(", ");
}

function describePermission(mode: DeliveryMode | null, outputMode: string | null): string {
  if (mode === "end-to-end") return "end-to-end, may merge without asking";
  return mode ?? (outputMode ? `OUTPUT_MODE ${outputMode}` : "no delivery mode in the text");
}

function describeOwnRules(included: boolean, lines: number): string {
  if (lines === 0) return "no own rules";
  return included ? `own rules, ${pluralizeLines(lines)}` : "own rules left out";
}

/** The words of one part. `short` counts what it would otherwise name. */
export function describePart(part: CopyPart, short = false): string {
  switch (part.kind) {
    case "prompt":
      return part.title ?? "no prompt";
    case "permission":
      return describePermission(part.mode, part.outputMode);
    case "missing":
      return short ? `${part.names.length} missing` : `${part.names.join(", ")} missing`;
    case "values":
      return describeValues(part.changed, short);
    case "task":
      return short ? "task" : `task: ${shorten(part.text)}`;
    case "cards":
      return part.titles.length === 0
        ? "no cards"
        : named(pluralizeCards(part.titles.length), part.titles, short);
    case "lists":
      return part.titles.length === 0
        ? "no vocabulary lists"
        : named(pluralizeLists(part.titles.length), part.titles, short);
    case "list-format":
      return LIST_FORMAT_LABELS[part.format];
    case "terms":
      return `${part.title}, ${part.count} term${part.count === 1 ? "" : "s"}`;
    case "terms-shape":
      return part.words.join(", ");
    case "document":
      return part.title;
    case "setting":
      return part.words;
    case "profile":
      return `profile ${part.name}`;
    case "overrides":
      return part.included ? "overrides" : "overrides left out";
    case "left-on-page":
      return `left on its page: ${part.what.join(", ")}`;
    case "own-rules":
      return describeOwnRules(part.included, part.lines);
  }
}

export const describeParts = (parts: readonly CopyPart[], short = false): string =>
  parts.map((part) => describePart(part, short)).join(" · ");

function isAddition(part: CopyPart): boolean {
  switch (part.kind) {
    case "cards":
    case "lists":
      return part.titles.length > 0;
    case "profile":
    case "overrides":
      return true;
    case "own-rules":
      return part.lines > 0;
    default:
      return false;
  }
}

/** What goes along with every prompt from the list. Empty when nothing was added. */
export const selectAdditions = (parts: readonly CopyPart[]): readonly CopyPart[] =>
  parts.filter(isAddition);

export const mayMergeWithoutAsking = (parts: readonly CopyPart[]): boolean =>
  parts.some((part) => part.kind === "permission" && part.mode === "end-to-end");
