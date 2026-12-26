import type { OutputMode, RefPin, VocabCopyMode } from "../../web/src/domain/types.ts";

export const CLI_NAME = "agent-prompts";

export const EXIT_OK = 0;
export const EXIT_ERROR = 1;
export const EXIT_USAGE = 2;

export type ExitCode = typeof EXIT_OK | typeof EXIT_ERROR | typeof EXIT_USAGE;

export const COMMAND_NAMES = ["list", "compose", "card", "vocab", "help"] as const;
export type CommandName = (typeof COMMAND_NAMES)[number];

export const LIST_KINDS = ["prompts", "cards", "vocab", "adapters", "tasks", "workflows"] as const;
export type ListKind = (typeof LIST_KINDS)[number];
export const DEFAULT_LIST_KIND: ListKind = "prompts";

export const OUTPUT_MODES: readonly OutputMode[] = ["compact", "inline", "task-only"];
export const VOCAB_FORMATS: readonly VocabCopyMode[] = ["terms", "diagnostic", "urls"];
export const DEFAULT_VOCAB_FORMAT: VocabCopyMode = "terms";
export const REF_PINS: readonly RefPin[] = ["main", "sha"];
export const DEFAULT_REF_PIN: RefPin = "main";

export const GENERAL_ALIAS = "general";
export const WORKFLOW_SLUG_PREFIX = "workflow-";
export const AUTO_ADAPTER = "auto";
export const TASK_BRIEF_PARAM = "TASK_BRIEF";
export const HARNESS_OVERLAY_PARAM = "HARNESS_OVERLAY";
export const FALLBACK_REPO_SLUG = "owner/agent-prompts";
export const REPO_SENTINEL_FILE = "prompts/ROOT.md";
export const JSON_INDENT = 2;
export const COLUMN_GAP = "  ";

export const FLAGS = {
  HELP_SHORT: "-h",
  HELP: "--help",
  JSON: "--json",
  REPO: "--repo",
  MODE: "--mode",
  ADAPTER: "--adapter",
  DELIVERY: "--delivery",
  CONTEXT: "--context",
  STAGE: "--stage",
  VOCAB: "--vocab",
  CODING_STYLE: "--coding-style",
  VOICE_STE: "--voice-ste",
  NO_WRAPPER: "--no-wrapper",
  PROFILE_URL: "--profile-url",
  TASK: "--task",
  SCOPE: "--scope",
  REF: "--ref",
  PARAM: "--param",
  FORMAT: "--format",
} as const;
