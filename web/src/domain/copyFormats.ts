import type { OutputMode } from "./types.ts";

type Option<T extends string> = readonly [value: T, label: string];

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

export function offerFormats(
  setting: OutputMode,
  textIn: (format: OutputMode) => string,
): { readonly options: readonly Option<OutputMode>[]; readonly chosen: OutputMode } {
  const texts = new Map(FORMAT_OPTIONS.map(([format]) => [format, textIn(format)]));
  const firstWithTextOf = (format: OutputMode) =>
    FORMAT_OPTIONS.find(([other]) => texts.get(other) === texts.get(format))?.[0] ?? format;
  return {
    options: FORMAT_OPTIONS.filter(([format]) => firstWithTextOf(format) === format),
    chosen: firstWithTextOf(setting),
  };
}
