export type DeliveryMode =
  | "ask-before-merge"
  | "end-to-end"
  | "ask-before-commit"
  | "read-only";

export type ContextLoading = "progressive" | "exhaustive";
export type OutputMode = "inline" | "compact" | "task-only";
export type ThemeMode = "system" | "light" | "dark";
export type RenderView = "rendered" | "raw";
export type SortMode = "pinned" | "az" | "updated";
export type RefPin = "main" | "sha";

export type ParamKind =
  | "segmented"
  | "select"
  | "hybrid"
  | "number"
  | "textarea"
  | "text"
  | "harness";

export interface ParamSpec {
  readonly name: string;
  readonly default: string;
  readonly allowed: string;
  readonly kind: ParamKind;
  readonly options: readonly string[];
  readonly presets: readonly string[];
}

export interface PromptReference {
  readonly path: string;
  readonly content: string;
}

export interface PromptItem {
  readonly slug: string;
  readonly kind: "general" | "task" | "workflow";
  readonly title: string;
  readonly summary: string;
  readonly category: string;
  readonly slot: string;
  readonly status: "active" | "deprecated";
  readonly supersededBy: string | null;
  readonly deprecationNote: string | null;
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
  readonly references: readonly PromptReference[];
  readonly isLocal?: boolean;
}

export interface AdapterDoc {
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

export interface Manifest {
  readonly repo: string;
  readonly headSha: string;
  readonly standalone: string;
  readonly selfContained: string;
  readonly remoteTask: string;
  readonly adapters: Readonly<Record<string, AdapterDoc>>;
  readonly prompts: readonly PromptItem[];
  readonly rulesDocs: readonly RuleDoc[];
}

export interface Profile {
  readonly id: string;
  readonly name: string;
  readonly builtin?: boolean;
  readonly optInDeploy?: boolean;
  readonly deliveryMode: DeliveryMode;
  readonly contextLoading: ContextLoading;
  readonly defaultScope: string;
  readonly harness: string;
  readonly outputMode: OutputMode;
  readonly wrapperOn: boolean;
  readonly voiceSteOn: boolean;
  readonly url: string;
  readonly body: string;
}

export interface SessionOverrides {
  readonly wrapperOn: boolean | null;
  readonly outputMode: OutputMode | null;
  readonly deliveryMode: DeliveryMode | null;
  readonly contextLoading: ContextLoading | null;
  readonly scope: string | null;
  readonly harness: string | null;
  readonly voiceSteOn: boolean | null;
  readonly refPin: RefPin;
}

export interface EffectiveSettings {
  readonly wrapperOn: boolean;
  readonly outputMode: OutputMode;
  readonly deliveryMode: DeliveryMode;
  readonly deliverySource: string;
  readonly contextLoading: ContextLoading;
  readonly scope: string;
  readonly harness: string;
  readonly voiceSteOn: boolean;
  readonly refPin: RefPin;
  readonly isModifiedFromProfile: boolean;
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
