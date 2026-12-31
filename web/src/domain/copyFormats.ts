import type { ListFormat } from "./copyChoice.ts";
import type { OutputMode } from "./types.ts";

type Option<T extends string> = readonly [value: T, label: string];

/** One name per copy format for the whole page: it says what the person gets. */
export const FORMAT_LABELS: Readonly<Record<OutputMode, string>> = {
  compact: "Links",
  inline: "Full text",
  "task-only": "Without the operating rules",
};

export const FORMAT_OPTIONS: readonly Option<OutputMode>[] = [
  ["compact", FORMAT_LABELS.compact],
  ["inline", FORMAT_LABELS.inline],
  ["task-only", FORMAT_LABELS["task-only"]],
];

export const LIST_FORMAT_LABELS: Readonly<Record<ListFormat, string>> = {
  terms: "with explanations",
  plain: "without explanations",
  checklist: "as a checklist",
  diagnostic: "for a review of the last answer",
  urls: "as addresses",
};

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
