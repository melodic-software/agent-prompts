import { PURPOSES } from "../../web/src/config.ts";
import type { RefPin } from "../../web/src/domain/types.ts";
import type { ListFormat } from "../../web/src/domain/vocabForm.ts";

export const CLI_NAME = "agent-prompts";

export const EXIT_OK = 0;
export const EXIT_ERROR = 1;
export const EXIT_USAGE = 2;

export type ExitCode = typeof EXIT_OK | typeof EXIT_ERROR | typeof EXIT_USAGE;

export const COMMAND_NAMES = ["list", "catalog", "compose", "card", "vocab", "help"] as const;
export type CommandName = (typeof COMMAND_NAMES)[number];

export const LIST_KINDS = ["prompts", "cards", "vocab", "adapters", "tasks", "workflows"] as const;
export type ListKind = (typeof LIST_KINDS)[number];
export const DEFAULT_LIST_KIND: ListKind = "prompts";

export const VOCAB_FORMATS: readonly ListFormat[] = ["terms", "checklist", "urls"];
export const DEFAULT_VOCAB_FORMAT: ListFormat = "terms";
export const NO_PURPOSE = "none";
export const VOCAB_PURPOSES: readonly string[] = [
  ...PURPOSES.purposes.map(({ id }) => id),
  NO_PURPOSE,
];
export const DEFAULT_VOCAB_PURPOSE = PURPOSES.default;
export const REF_PINS: readonly RefPin[] = ["main", "sha"];
export const DEFAULT_REF_PIN: RefPin = "main";

export const GENERAL_ALIAS = "general";
export const WORKFLOW_SLUG_PREFIX = "workflow-";
export const AUTO_ADAPTER = "auto";
export const TASK_BRIEF_PARAM = "TASK_BRIEF";
export const HARNESS_OVERLAY_PARAM = "HARNESS_OVERLAY";
export const OUTPUT_MODE_PARAM = "OUTPUT_MODE";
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
  VOICE_STE: "--voice-ste",
  NO_WRAPPER: "--no-wrapper",
  PROFILE_URL: "--profile-url",
  TASK: "--task",
  SCOPE: "--scope",
  REF: "--ref",
  PARAM: "--param",
  FORMAT: "--format",
  PURPOSE: "--purpose",
  EXPLAINED: "--explained",
} as const;
