import { pluralizeCards } from "./cards.ts";
import { describeOverrides, pluralizeLists } from "./effectiveSettings.ts";
import type { PromptItem, TabState } from "./types.ts";

const CLEARED = {
  cardSlugs: [],
  attachedVocabs: null,
  tickedTerms: {},
  promptSettings: {},
  paramValues: {},
  copiedValues: {},
  flowModifiers: {},
  ownRulesOn: true,
} as const satisfies Partial<TabState>;

function countValues(paramValues: TabState["paramValues"], prompts: readonly PromptItem[]) {
  let values = 0;
  let hasTask = false;
  for (const [slug, typed] of Object.entries(paramValues)) {
    const params = prompts.find((prompt) => prompt.slug === slug)?.params ?? [];
    for (const [name, value] of Object.entries(typed)) {
      if (name === "TASK_BRIEF") hasTask ||= value.trim() !== "";
      else if (value !== params.find((param) => param.name === name)?.default) values += 1;
    }
  }
  return { values, hasTask };
}

type Named = Exclude<keyof typeof CLEARED, "copiedValues" | "ownRulesOn">;
type NameWords = (tab: TabState, prompts: readonly PromptItem[]) => readonly (string | false)[];

const NAMES: Readonly<Record<Named, NameWords>> = {
  cardSlugs: ({ cardSlugs }) => [cardSlugs.length > 0 && pluralizeCards(cardSlugs.length)],
  attachedVocabs: ({ attachedVocabs: lists }) => [
    lists !== null && (lists.length > 0 ? pluralizeLists(lists.length) : "the choice of lists"),
  ],
  tickedTerms: ({ tickedTerms }) => [Object.keys(tickedTerms).length > 0 && "the ticked terms"],
  flowModifiers: ({ flowModifiers }) => [
    Object.values(flowModifiers).some((ids) => ids.length > 0) && "the lists added to flows",
  ],
  paramValues: ({ paramValues }, prompts) => {
    const { values, hasTask } = countValues(paramValues, prompts);
    return [hasTask && "the task", values > 0 && `${values} value${values === 1 ? "" : "s"}`];
  },
  promptSettings: ({ promptSettings }) => {
    const changed = Object.values(promptSettings).filter(
      (setting) => describeOverrides(setting).length > 0,
    ).length;
    return [changed > 0 && `the settings of ${changed} prompt${changed === 1 ? "" : "s"}`];
  },
};

function joinWords(words: readonly string[]): string {
  const [last = "", ...others] = [...words].reverse();
  return others.length > 0 ? `${others.reverse().join(", ")} and ${last}` : last;
}

export function planStartOver(
  tab: TabState,
  prompts: readonly PromptItem[],
): { readonly label: string; readonly cleared: typeof CLEARED } | null {
  const { ownRulesOn } = tab;
  const words = Object.values(NAMES)
    .flatMap((name) => name(tab, prompts))
    .filter((word) => word !== false);
  if (words.length === 0 && ownRulesOn) return null;
  const cleared = words.length > 0 ? `${joinWords(words)} cleared` : "";
  const rules = ownRulesOn ? "" : "your rules are on again";
  return {
    label: `Started over: ${[cleared, rules].filter(Boolean).join("; ")}`,
    cleared: CLEARED,
  };
}
