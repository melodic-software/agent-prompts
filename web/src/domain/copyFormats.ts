import type { OutputMode, VocabCopyMode } from "./types.ts";

type Option<T extends string> = readonly [value: T, label: string];

const LINKS = "Links";

/** One name per copy format for the whole page: it says what the person gets. */
export const FORMAT_LABELS: Readonly<Record<OutputMode, string>> = {
  compact: LINKS,
  inline: "Full text",
  "task-only": "Task text only",
};

export const FORMAT_OPTIONS: readonly Option<OutputMode>[] = [
  ["compact", FORMAT_LABELS.compact],
  ["inline", FORMAT_LABELS.inline],
  ["task-only", FORMAT_LABELS["task-only"]],
];

export const LIST_FORMAT_LABELS: Readonly<Record<VocabCopyMode, string>> = {
  terms: "Terms",
  diagnostic: "Review task",
  urls: LINKS,
};

export const LIST_FORMAT_OPTIONS: readonly Option<VocabCopyMode>[] = [
  ["terms", LIST_FORMAT_LABELS.terms],
  ["diagnostic", LIST_FORMAT_LABELS.diagnostic],
  ["urls", LIST_FORMAT_LABELS.urls],
];

/** The formats that give different texts. `chosen` is the one offered whose text the setting gives. */
export function offerFormats(
  setting: OutputMode,
  textIn: (format: OutputMode) => string,
): {
  readonly options: readonly Option<OutputMode>[];
  readonly chosen: OutputMode;
} {
  const texts = new Map(FORMAT_OPTIONS.map(([format]) => [format, textIn(format)]));
  const firstWithTextOf = (format: OutputMode) =>
    FORMAT_OPTIONS.find(([other]) => texts.get(other) === texts.get(format))?.[0] ?? format;
  return {
    options: FORMAT_OPTIONS.filter(([format]) => firstWithTextOf(format) === format),
    chosen: firstWithTextOf(setting),
  };
}
