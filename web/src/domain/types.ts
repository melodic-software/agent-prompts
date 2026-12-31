import type { CardStage } from "../taxonomy.ts";

export type { CardStage };
export type ActiveTab = "prompts" | "cards" | "rules" | "vocabulary" | "guides";
export type DeliveryMode = "ask-before-merge" | "end-to-end" | "ask-before-commit" | "read-only";

/** "prompt-default" lets each prompt decide, as shipped; a delivery mode holds for all prompts. */
export type ProfileDelivery = DeliveryMode | "prompt-default";
export type DeliverySource =
  "session override" | "task parameter" | "task output mode" | "task default" | "profile default";

export type ContextLoading = "progressive" | "exhaustive";
export type OutputMode = "inline" | "compact" | "task-only";
export type LifecycleStage =
  "auto" | "discover" | "prototype" | "design" | "implement" | "verify" | "deliver" | "custom";
export type VocabCopyMode = "terms" | "diagnostic" | "urls";
export type VocabViewMode = "flows" | "domains" | "all" | "presets";
export type VocabPresetType = "all" | "saved" | "cross" | "domain";
export type VocabSortMode = "tier" | "title" | "terms" | "selected";
export type VocabDensity = "cards" | "compact";
export type ThemeMode = "system" | "light" | "dark";
export type RenderView = "rendered" | "raw";
export type SortMode = "pinned" | "az" | "updated";
export type RefPin = "main" | "sha";

type ParamKind = "segmented" | "select" | "hybrid" | "number" | "textarea" | "text" | "harness";

export interface ParamSpec {
  readonly name: string;
  readonly default: string;
  readonly allowed: string;
  readonly kind: ParamKind;
  readonly options: readonly string[];
  readonly presets: readonly string[];
}

export interface PromptItem {
  readonly slug: string;
  readonly kind: "general" | "task" | "workflow";
  readonly title: string;
  readonly summary: string;
  readonly category: string;
  readonly slot: string;
  readonly sourceLabel: string;
  readonly sourceUrl: string;
  readonly updatedAt: string;
  readonly primaryFile: string;
  readonly primaryPath: string;
  readonly starterPath?: string;
  readonly readmeMd: string;
  readonly promptMd: string | null;
  readonly verbatimMd: string | null;
  readonly harnesses: Readonly<Record<string, string>>;
  readonly params: readonly ParamSpec[];
  readonly isLocal?: boolean;
}

interface AdapterDoc {
  readonly slug: string;
  readonly path: string;
  readonly updatedAt: string;
  readonly content: string;
}

export interface RuleBindAction {
  readonly type: "use-adapter" | "open-prompt";
  readonly slug: string;
  readonly label: string;
}

export interface RuleDoc {
  readonly id: string;
  readonly title: string;
  readonly path: string;
  readonly group: string;
  readonly lines: number;
  readonly bytes: number;
  readonly updatedAt: string;
  readonly content: string;
  readonly bindAction: RuleBindAction | null;
}

interface VocabSubGroupMeta {
  readonly name: string;
  readonly count: number;
}

export interface VocabDomain {
  readonly slug: string;
  readonly title: string;
  readonly family: string;
  readonly familySlug: string;
  readonly summary: string;
  readonly path: string;
  readonly subGroups: readonly VocabSubGroupMeta[];
  readonly scopes: readonly string[];
  readonly vocabCount: number;
  readonly lines: number;
  readonly bytes: number;
  readonly updatedAt: string;
  readonly content: string;
}

export interface VocabDoc {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly path: string;
  readonly domainSlug: string;
  readonly domain: string;
  readonly familySlug: string;
  readonly cluster: string;
  readonly subGroup: string;
  readonly tierOrder: number;
  readonly scope: readonly string[];
  readonly related: readonly string[];
  readonly previewTerms: readonly string[];
  readonly summary: string;
  readonly headings: readonly string[];
  readonly termCount: number;
  readonly lines: number;
  readonly bytes: number;
  readonly updatedAt: string;
  readonly content: string;
  readonly isLocal?: boolean;
}

export interface VocabPreset {
  readonly id: string;
  readonly name: string;
  readonly summary: string;
  readonly slugs: readonly string[];
  readonly domainSlug: string | null;
  readonly isCustom?: boolean;
}

interface VocabFlowModifier {
  readonly id: string;
  readonly label: string;
  readonly stages: readonly number[];
  readonly slugs: readonly string[];
}

export interface VocabFlowStage {
  readonly order: number;
  readonly name: string;
  readonly isPrevis: boolean;
  readonly goal: string;
  readonly roles: readonly string[];
  readonly slugs: readonly string[];
  readonly exitGate: string;
}

export interface VocabFlow {
  readonly id: string;
  readonly path: string;
  readonly name: string;
  readonly summary: string;
  readonly modifiers: readonly VocabFlowModifier[];
  readonly stages: readonly VocabFlowStage[];
}

export interface VocabInspectContext {
  readonly sourceLabel: string;
  readonly slugs: readonly string[];
}

export interface PromptCard {
  readonly slug: string;
  readonly stage: CardStage;
  readonly stageOrder: number;
  readonly catalogOrder: number;
  readonly isAnytime: boolean;
  readonly title: string;
  readonly whenToUse: string;
  readonly deepOwnerPath: string;
  readonly deepOwnerLabel: string;
  readonly path: string;
  readonly words: number;
  readonly lines: number;
  readonly bytes: number;
  readonly updatedAt: string;
  readonly content: string;
}

interface GuideDoc {
  readonly id: string;
  readonly slug: string;
  readonly title: string;
  readonly category: string;
  readonly summary: string;
  readonly path: string;
  readonly lines: number;
  readonly bytes: number;
  readonly updatedAt: string;
  readonly content: string;
}

export interface DocLinkTarget {
  readonly tab: ActiveTab;
  readonly id: string;
}

interface StarterDoc {
  readonly path: string;
  readonly content: string;
}

interface ComposerStarters {
  readonly standalone: StarterDoc;
  readonly selfContained: StarterDoc;
  readonly remoteTask: StarterDoc;
}

export interface Manifest {
  readonly repo: string;
  readonly headSha: string;
  readonly composerStarters: ComposerStarters;
  readonly adapters: Readonly<Record<string, AdapterDoc>>;
  readonly prompts: readonly PromptItem[];
  readonly rulesDocs: readonly RuleDoc[];
  readonly vocabDomains: readonly VocabDomain[];
  readonly vocabularies: readonly VocabDoc[];
  readonly vocabPresets: readonly VocabPreset[];
  readonly vocabFlows: readonly VocabFlow[];
  readonly vocabularyIndex: RuleDoc;
  readonly cards: readonly PromptCard[];
  readonly guides: readonly GuideDoc[];
}

export interface Profile {
  readonly id: string;
  readonly name: string;
  readonly builtin?: boolean;
  readonly optInDeploy?: boolean;
  readonly deliveryMode: ProfileDelivery;
  /** Set by builds that know "prompt-default"; without it, ask-before-merge of Universal was never a choice. */
  readonly deliveryRevision?: 2;
  readonly contextLoading: ContextLoading;
  readonly defaultScope: string;
  readonly harness: string;
  readonly outputMode: OutputMode;
  readonly wrapperOn: boolean;
  readonly lifecycleStage?: LifecycleStage;
  readonly customRuleRefs?: readonly string[];
  readonly defaultVocabs?: readonly string[];
  readonly url: string;
  readonly body: string;
}

/** What a person sets on the page of one prompt instead of what the profile says. */
export interface PromptSettings {
  readonly wrapperOn: boolean | null;
  readonly lifecycleStage: LifecycleStage | null;
  readonly customRuleRefs: readonly string[] | null;
  readonly outputMode: OutputMode | null;
  readonly deliveryMode: DeliveryMode | null;
  readonly contextLoading: ContextLoading | null;
  readonly scope: string | null;
  readonly harness: string | null;
  readonly refPin: RefPin;
}

export interface SessionOverrides extends PromptSettings {
  readonly vocabs: readonly string[] | null;
}

/** What an agent may do, decided once for the delivery mode and the prompt's own OUTPUT_MODE. */
export interface Permission {
  readonly deliveryMode: DeliveryMode;
  readonly deliverySource: DeliverySource;
  /** The OUTPUT_MODE in the text; null for a prompt without one. */
  readonly taskOutputMode: string | null;
  /** The field that holds the other one back because it is stricter. */
  readonly heldBackBy: "OUTPUT_MODE" | "DELIVERY_MODE" | null;
}

export interface EffectiveSettings extends Permission {
  readonly wrapperOn: boolean;
  readonly lifecycleStage: LifecycleStage;
  readonly customRuleRefs: readonly string[];
  readonly outputMode: OutputMode;
  readonly contextLoading: ContextLoading;
  readonly scope: string;
  readonly harness: string;
  readonly vocabSlugs: readonly string[];
  readonly refPin: RefPin;
  readonly isModifiedFromProfile: boolean;
  readonly canSaveToProfile: boolean;
}

export interface AssembledPrompt {
  readonly text: string;
  readonly effective: EffectiveSettings;
}

export type ParamValuesMap = Readonly<Record<string, Readonly<Record<string, string>>>>;

export interface SourceFileEntry {
  readonly path: string | null;
  readonly content: string;
}

export interface PersistedState {
  readonly selectedSlug: string;
  readonly pinned: readonly string[];
  readonly universalProfile: Profile;
  readonly customProfiles: readonly Profile[];
  readonly orgOptInEnabled: boolean;
  readonly activeProfileId: string;
  readonly overridesOn: boolean;
  readonly localPrompts: readonly PromptItem[];
  readonly localVocabs: readonly VocabDoc[];
  readonly customVocabPresets: readonly VocabPreset[];
  readonly temporaryRules: string;
}

export interface BackupPayload {
  readonly version: number;
  readonly universalProfile: Profile;
  readonly customProfiles: readonly Profile[];
  readonly localPrompts: readonly PromptItem[];
  readonly localVocabs: readonly VocabDoc[];
  readonly customVocabPresets: readonly VocabPreset[];
  readonly pinned: readonly string[];
  readonly temporaryRules: string;
}

/** What belongs to one browser tab: it survives a reload there, and a new tab starts without it. */
export interface TabState {
  readonly cardSlugs: readonly string[];
  readonly selectedVocabSlugs: readonly string[];
  readonly tickedTerms: Readonly<Record<string, readonly string[]>>;
  readonly promptSettings: Readonly<Record<string, PromptSettings>>;
  /** The lists attached for every prompt; null while the profile decides. */
  readonly attachedVocabs: readonly string[] | null;
  readonly paramValues: ParamValuesMap;
  /** The values as they were when their prompt was last copied. */
  readonly copiedValues: ParamValuesMap;
  readonly ownRulesOn: boolean;
  readonly vocabCopyMode: VocabCopyMode;
  readonly drafts: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
}

/** Saved for new tabs, but another tab never changes them in this one. */
export type TabChoice = "selectedSlug" | "activeProfileId" | "overridesOn" | "orgOptInEnabled";

export type Work = PersistedState & TabState;
