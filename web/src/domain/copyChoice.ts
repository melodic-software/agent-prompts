import type { DesignPosture, TrackerMode } from "./assignment.ts";
import type {
  OutputMode,
  ParamSpec,
  PersistedState,
  PromptItem,
  PromptSettings,
  TabState,
  TickedTerms,
} from "./types.ts";
import type { ListFormat, TermsForm } from "./vocabForm.ts";

interface Extras {
  readonly cards: readonly string[];
  readonly ownRules: boolean;
}

interface WithTerms {
  readonly terms?: TickedTerms;
}

export interface PromptChoice extends Extras, WithTerms, Pick<TermsForm, "explained"> {
  readonly kind: "prompt";
  readonly slug: string;
  readonly profileId: string;
  readonly overridesOn: boolean;
  readonly settings: PromptSettings;
  readonly values: Readonly<Record<string, string>>;
  readonly lists: readonly string[] | null;
}

export interface ExtrasChoice extends Extras, WithTerms, TermsForm {
  readonly kind: "extras";
  readonly task: string;
  readonly lists: readonly string[];
}

export interface ListsChoice extends WithTerms, TermsForm {
  readonly kind: "lists";
  readonly slugs: readonly string[];
  readonly format: ListFormat;
}

export interface TermsChoice extends TermsForm {
  readonly kind: "terms";
  readonly slug: string;
  readonly ids: readonly string[];
  readonly format: Exclude<ListFormat, "urls">;
}

export interface StageChoice extends TermsForm {
  readonly kind: "stage";
  readonly flowId: string;
  readonly stage: number;
  readonly modifiers: readonly string[];
}

export interface AssignmentChoice extends WithTerms, Pick<TermsForm, "explained"> {
  readonly kind: "assignment";
  readonly slugs: readonly string[];
  readonly purpose: string;
  readonly tracker: TrackerMode;
  readonly design: DesignPosture;
}

export interface DocumentChoice {
  readonly kind: "document";
  readonly path: string;
}

export interface TermChoice {
  readonly kind: "term";
  readonly name: string;
}

export type CopyChoice =
  | PromptChoice
  | ExtrasChoice
  | ListsChoice
  | TermsChoice
  | StageChoice
  | AssignmentChoice
  | DocumentChoice
  | TermChoice;

type ExtraKind = "task" | "lists" | "cards" | "own-rules";

export type CopyRequest =
  | {
      readonly from: "prompt-page" | "prompt-list";
      readonly slug: string;
      readonly outputMode?: OutputMode;
      readonly explained?: boolean;
    }
  | ({ readonly from: "extras"; readonly take: readonly ExtraKind[] } & TermsForm)
  | CopyChoice;

export type CopySettings = Pick<
  TabState & PersistedState,
  | "selectedSlug"
  | "activeProfileId"
  | "overridesOn"
  | "promptSettings"
  | "attachedVocabs"
  | "tickedTerms"
  | "paramValues"
  | "cardSlugs"
  | "ownRulesOn"
>;

const isPlaceholder = (preset: string): boolean => /^<.+>$/s.test(preset.trim());

export const needsOwnWords = ({ default: preset }: ParamSpec): boolean =>
  preset.trim() === "" || isPlaceholder(preset);

export function isValueMissing({ isLocal, params }: PromptItem, value: string): boolean {
  if (value.trim() === "") return isLocal === true;
  return params.some(({ default: preset }) => isPlaceholder(preset) && preset === value);
}

function isTaskWord(item: PromptItem | undefined, name: string): boolean {
  if (name === "TASK_BRIEF") return true;
  const spec = item?.params.find((param) => param.name === name);
  return !spec || needsOwnWords(spec);
}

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

export function withoutTaskWords(choice: CopyChoice, prompts: readonly PromptItem[]): CopyChoice {
  if (choice.kind === "extras") return { ...choice, task: "" };
  if (choice.kind !== "prompt") return choice;
  const item = prompts.find(({ slug }) => slug === choice.slug);
  const kept = Object.entries(choice.values).filter(([name]) => !isTaskWord(item, name));
  return { ...choice, values: Object.fromEntries(kept) };
}
