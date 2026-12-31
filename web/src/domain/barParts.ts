import {
  type CopyPart,
  describeList,
  describeMissing,
  describePart,
  describeValue,
  type ForEachPart,
} from "./copyParts.ts";
import type { PromptSettings } from "./types.ts";

/** What a press on a part of the bar does. */
export type PartChange =
  | { readonly kind: "ask-before-merge" }
  | { readonly kind: "focus-value"; readonly name: string }
  | { readonly kind: "reset-value"; readonly name: string }
  | { readonly kind: "clear-task" }
  | { readonly kind: "card-off"; readonly slug: string }
  | { readonly kind: "list-off"; readonly slug: string }
  | { readonly kind: "reset-setting"; readonly name: keyof PromptSettings }
  | { readonly kind: "rules-off" }
  | { readonly kind: "rules-on" }
  | { readonly kind: "profile-rules-on" };

/** One thing in the bar, with the way to change it where there is one. */
export interface BarPart {
  readonly id: string;
  readonly words: string;
  readonly tone: "normal" | "muted" | "warn";
  readonly change: PartChange | null;
}

const bar = (
  id: string,
  words: string,
  change: PartChange | null = null,
  tone: BarPart["tone"] = "normal",
): BarPart => ({ id, words, tone, change });

// Why: the name in front of the parts says these already.
const notInBar = (): readonly BarPart[] => [];
const plain = (part: CopyPart): readonly BarPart[] => [bar(part.kind, describePart(part))];

const BAR_PARTS: ForEachPart<readonly BarPart[]> = {
  prompt: notInBar,
  "list-format": notInBar,
  terms: notInBar,
  "terms-shape": notInBar,
  stage: notInBar,
  assignment: notInBar,
  document: notInBar,
  permission: (part) => {
    const words = describePart(part);
    return part.mode === "end-to-end"
      ? [bar("permission", words, { kind: "ask-before-merge" }, "warn")]
      : [bar("permission", words, null, part.mode || part.outputMode ? "normal" : "muted")];
  },
  missing: ({ names }) =>
    names.map((name) => {
      const words = describeMissing([name]);
      return bar(`missing:${name}`, words, { kind: "focus-value", name }, "warn");
    }),
  values: (part) =>
    part.changed.length === 0
      ? [bar("values", describePart(part), null, "muted")]
      : part.changed.map((value) =>
          bar(`value:${value.name}`, describeValue(value), {
            kind: "reset-value",
            name: value.name,
          }),
        ),
  task: (part) => [bar("task", describePart(part), { kind: "clear-task" })],
  cards: (part) =>
    part.items.length === 0
      ? [bar("cards", describePart(part), null, "muted")]
      : part.items.map(({ slug, title }) => bar(`card:${slug}`, title, { kind: "card-off", slug })),
  lists: (part) =>
    part.items.length === 0
      ? [bar("lists", describePart(part), null, "muted")]
      : part.items.map((item) =>
          bar(`list:${item.slug}`, describeList(item), { kind: "list-off", slug: item.slug }),
        ),
  setting: ({ name, words }) => [bar(`setting:${name}`, words, { kind: "reset-setting", name })],
  profile: plain,
  "left-on-page": plain,
  overrides: (part) =>
    part.included
      ? []
      : [bar("overrides", describePart(part), { kind: "profile-rules-on" }, "warn")],
  "own-rules": (part) =>
    part.included
      ? [bar("own-rules", describePart(part), { kind: "rules-off" })]
      : [bar("own-rules", describePart(part), { kind: "rules-on" }, "warn")],
};

const toBarParts = (part: CopyPart): readonly BarPart[] =>
  (BAR_PARTS[part.kind] as (part: CopyPart) => readonly BarPart[])(part);

/** Everything that a copy holds, one entry for each thing that can be left out alone. */
export const listBarParts = (parts: readonly CopyPart[]): readonly BarPart[] =>
  parts.flatMap(toBarParts);

const PHONE_ORDER = [
  "missing",
  "permission",
  "rules-left-out",
  "cards",
  "lists",
  "task",
  "values",
  "setting",
  "own-rules",
];
const NEVER_CUT = 2;
const SEPARATOR = " · ";

interface ShortPart {
  readonly rank: number;
  readonly words: string;
}

const isLeftOut = (part: CopyPart): boolean =>
  (part.kind === "own-rules" || part.kind === "overrides") && !part.included;

function toShortPart(part: CopyPart): ShortPart {
  const place = PHONE_ORDER.indexOf(isLeftOut(part) ? "rules-left-out" : part.kind);
  return { rank: place < 0 ? PHONE_ORDER.length : place, words: describePart(part, true) };
}

function toShortParts(parts: readonly CopyPart[]): readonly ShortPart[] {
  const named = parts.filter(
    (part) => toBarParts(part).length > 0 && !(part.kind === "values" && part.changed.length === 0),
  );
  const settings = named.filter(({ kind }) => kind === "setting");
  const words = `${settings.length} setting${settings.length === 1 ? "" : "s"}`;
  return named
    .filter((part) => part.kind !== "setting" || part === settings[0])
    .map((part) => ({ ...toShortPart(part), ...(part.kind === "setting" ? { words } : {}) }));
}

/** All parts of a copy in few words, for a line that is too narrow for their names. */
export const shortenParts = (parts: readonly CopyPart[]): string =>
  toShortParts(parts)
    .map(({ words }) => words)
    .join(SEPARATOR);

/**
 * The same for a phone, with the most important first. `fits` measures a text; what does not fit in is counted at
 * the end. A missing value and the permission always stay.
 */
export function shortenForPhone(
  parts: readonly CopyPart[],
  fits: (words: string) => boolean,
): string {
  const ordered = [...toShortParts(parts)].sort((a, b) => a.rank - b.rank);
  const { length: fixed } = ordered.filter(({ rank }) => rank < NEVER_CUT);
  for (let shown = ordered.length; ; shown -= 1) {
    const left = ordered.length - shown;
    const words = [
      ...ordered.slice(0, shown).map((part) => part.words),
      ...(left > 0 ? [`+${left}`] : []),
    ].join(SEPARATOR);
    if (shown <= fixed || fits(words)) return words;
  }
}
