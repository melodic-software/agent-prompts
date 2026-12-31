import type {
  PersistedState,
  PromptItem,
  PromptSettings,
  TabState,
  VocabCopyMode,
} from "./types.ts";
import type { VocabTermOrder } from "./vocabSections.ts";

interface Extras {
  readonly cards: readonly string[];
  readonly ownRules: boolean;
}

/** A prompt as it was copied: enough to build its text again with the own rules of now. */
export interface PromptChoice extends Extras {
  readonly kind: "prompt";
  readonly slug: string;
  readonly profileId: string;
  readonly overridesOn: boolean;
  readonly settings: PromptSettings;
  readonly values: Readonly<Record<string, string>>;
  /** null: the lists of the profile. */
  readonly lists: readonly string[] | null;
}

/** What goes along with a prompt, without the prompt. */
export interface ExtrasChoice extends Extras {
  readonly kind: "extras";
  readonly task: string;
  readonly lists: readonly string[];
}

export interface ListsChoice {
  readonly kind: "lists";
  readonly slugs: readonly string[];
  readonly format: VocabCopyMode;
}

export interface TermsChoice {
  readonly kind: "terms";
  readonly slug: string;
  readonly ids: readonly string[];
  readonly shape: "section" | "terms" | "checklist";
  readonly termsOnly: boolean;
  readonly order: VocabTermOrder;
}

export interface DocumentChoice {
  readonly kind: "document";
  readonly path: string;
}

export type CopyChoice = PromptChoice | ExtrasChoice | ListsChoice | TermsChoice | DocumentChoice;

export type ExtraKind = "task" | "lists" | "cards" | "own-rules";

/** A copy button says what it stands for; what is set at the time of the press decides the choice. */
export type CopyRequest =
  | { readonly from: "prompt-page" | "prompt-list"; readonly slug: string }
  | { readonly from: "extras"; readonly take: readonly ExtraKind[] }
  | CopyChoice;

export type CopySettings = Pick<
  TabState & PersistedState,
  | "selectedSlug"
  | "activeProfileId"
  | "overridesOn"
  | "promptSettings"
  | "attachedVocabs"
  | "paramValues"
  | "cardSlugs"
  | "ownRulesOn"
>;

/** `<…>` stands where a person has to say something. */
export const isPlaceholder = (value: string): boolean => /^<.+>$/s.test(value.trim());

function isTaskWord(item: PromptItem | undefined, name: string): boolean {
  if (name === "TASK_BRIEF") return true;
  const spec = item?.params.find((param) => param.name === name);
  return !spec || isPlaceholder(spec.default);
}

/** The choice without end-to-end where a person chose it for one session: a reload ends that. */
export function endSession(choice: CopyChoice): CopyChoice {
  if (choice.kind !== "prompt") return choice;
  const { settings, values } = choice;
  const { DELIVERY_MODE: mode, ...others } = values;
  return {
    ...choice,
    settings:
      settings.deliveryMode === "end-to-end" ? { ...settings, deliveryMode: null } : settings,
    values: mode === "end-to-end" ? others : values,
  };
}

/** What may stay in the browser after the tab is closed: the choice without words for one task. */
export function withoutTaskWords(choice: CopyChoice, prompts: readonly PromptItem[]): CopyChoice {
  if (choice.kind === "extras") return { ...choice, task: "" };
  if (choice.kind !== "prompt") return choice;
  const item = prompts.find(({ slug }) => slug === choice.slug);
  const kept = Object.entries(choice.values).filter(([name]) => !isTaskWord(item, name));
  return { ...choice, values: Object.fromEntries(kept) };
}
