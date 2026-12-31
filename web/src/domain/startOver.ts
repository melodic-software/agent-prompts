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

function joinWords(words: readonly string[]): string {
  const [last = "", ...others] = [...words].reverse();
  return others.length > 0 ? `${others.reverse().join(", ")} and ${last}` : last;
}

/**
 * Takes a browser tab back to the state of a new one. null: there is nothing to clear. Own texts, pins and profiles are
 * no part of it.
 */
export function planStartOver(
  tab: TabState,
  prompts: readonly PromptItem[],
): { readonly label: string; readonly cleared: typeof CLEARED } | null {
  const { cardSlugs, attachedVocabs, tickedTerms, promptSettings, paramValues, ownRulesOn } = tab;
  const { values, hasTask } = countValues(paramValues, prompts);
  const settings = Object.values(promptSettings).filter(
    (setting) => describeOverrides(setting).length > 0,
  ).length;
  const lists = attachedVocabs?.length ?? 0;
  const words = [
    cardSlugs.length > 0 && pluralizeCards(cardSlugs.length),
    attachedVocabs !== null && (lists > 0 ? pluralizeLists(lists) : "the choice of lists"),
    Object.keys(tickedTerms).length > 0 && "the ticked terms",
    hasTask && "the task",
    values > 0 && `${values} value${values === 1 ? "" : "s"}`,
    settings > 0 && `the settings of ${settings} prompt${settings === 1 ? "" : "s"}`,
  ].filter((word) => word !== false);
  if (words.length === 0 && ownRulesOn) return null;
  const cleared = words.length > 0 ? `${joinWords(words)} cleared` : "";
  const rules = ownRulesOn ? "" : "your rules are on again";
  return {
    label: `Started over: ${[cleared, rules].filter(Boolean).join("; ")}`,
    cleared: CLEARED,
  };
}
