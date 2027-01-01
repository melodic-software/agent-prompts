import { CONTEXT_LOADING_MODES, OUTPUT_MODES } from "../../web/src/domain/effectiveSettings.ts";
import { LIFECYCLE_STAGE_SPECS } from "../../web/src/domain/lifecycleStages.ts";
import { DELIVERY_MODES } from "../../web/src/domain/permission.ts";
import {
  CLI_NAME,
  type CommandName,
  DEFAULT_LIST_KIND,
  DEFAULT_REF_PIN,
  DEFAULT_VOCAB_FORMAT,
  DEFAULT_VOCAB_PURPOSE,
  FLAGS,
  LIST_KINDS,
  REF_PINS,
  VOCAB_FORMATS,
  VOCAB_PURPOSES,
} from "./constants.ts";

const LIFECYCLE_STAGES_TEXT = LIFECYCLE_STAGE_SPECS.map((spec) => spec.id).join("|");

function buildGlobalHelp(): string {
  return [
    `Usage: ${CLI_NAME} <command> [options]`,
    "",
    "Commands:",
    `  list [kind]         List catalog entries (${LIST_KINDS.join("|")}; default: ${DEFAULT_LIST_KIND})`,
    "  catalog             Print every catalog item as JSON, as published beside the page",
    "  compose [slug]      Assemble a prompt using the canonical composition engine",
    "  card <slug...>      Compose one or more canonical lifecycle cards in stage order",
    "  vocab <slug...>     Render one or more vocabulary slices",
    "  help [command]      Show global or command-specific help",
    "",
    "Global Options:",
    `  ${FLAGS.REPO} <path>       Path to an agent-prompts repository checkout`,
    `  ${FLAGS.JSON}              Emit structured JSON output`,
    `  ${FLAGS.HELP_SHORT}, ${FLAGS.HELP}          Show help`,
    "",
    `Run "${CLI_NAME} help <command>" for command-specific options.`,
  ].join("\n");
}

function buildListHelp(): string {
  return [
    `Usage: ${CLI_NAME} list [kind] [options]`,
    "",
    `Kinds: ${LIST_KINDS.join(", ")} (default: ${DEFAULT_LIST_KIND})`,
    "",
    "Options:",
    `  ${FLAGS.JSON}              Emit structured JSON output`,
    `  ${FLAGS.REPO} <path>       Path to an agent-prompts repository checkout`,
    `  ${FLAGS.HELP_SHORT}, ${FLAGS.HELP}          Show this help`,
  ].join("\n");
}

function buildCatalogHelp(): string {
  return [
    `Usage: ${CLI_NAME} catalog [options]`,
    "",
    "Print every catalog item as JSON, with its raw file URL and page link.",
    "",
    "Options:",
    `  ${FLAGS.REPO} <path>       Path to an agent-prompts repository checkout`,
    `  ${FLAGS.HELP_SHORT}, ${FLAGS.HELP}          Show this help`,
  ].join("\n");
}

function buildComposeHelp(): string {
  return [
    `Usage: ${CLI_NAME} compose [slug] [options]`,
    "",
    'Omit [slug] (or pass "general") to compose the standing universal session.',
    "",
    "Options:",
    `  ${FLAGS.MODE} <mode>           Output mode (${OUTPUT_MODES.join("|")})`,
    `  ${FLAGS.ADAPTER} <slug>        Harness adapter slug (or "auto")`,
    `  ${FLAGS.DELIVERY} <mode>       Delivery mode (${DELIVERY_MODES.join("|")})`,
    `  ${FLAGS.CONTEXT} <mode>        Context loading (${CONTEXT_LOADING_MODES.join("|")})`,
    `  ${FLAGS.STAGE} <stage>         Lifecycle stage (${LIFECYCLE_STAGES_TEXT})`,
    `  ${FLAGS.VOCAB} <slug1,slug2>   Attach vocabulary slice(s) (repeatable)`,
    `  ${FLAGS.EXPLAINED}             Add the explanations of the vocabulary terms`,
    `  ${FLAGS.VOICE_STE}             Append the ste-voice card (Simplified Technical English)`,
    `  ${FLAGS.NO_WRAPPER}            Disable operating rules wrapper`,
    `  ${FLAGS.PROFILE_URL} <url>     Attach profile override URL`,
    `  ${FLAGS.TASK} <text>           Task brief text for general or workflow prompts`,
    `  ${FLAGS.SCOPE} <text>          Default scope override`,
    `  ${FLAGS.REF} <pin>             Raw URL ref pin for compact mode (${REF_PINS.join("|")}; default: ${DEFAULT_REF_PIN})`,
    `  ${FLAGS.PARAM} <KEY=VALUE>     Override a task parameter (repeatable)`,
    `  ${FLAGS.JSON}                  Emit structured JSON output`,
    `  ${FLAGS.REPO} <path>           Path to an agent-prompts repository checkout`,
    `  ${FLAGS.HELP_SHORT}, ${FLAGS.HELP}              Show this help`,
  ].join("\n");
}

function buildCardHelp(): string {
  return [
    `Usage: ${CLI_NAME} card <slug...> [options]`,
    "",
    "Compose one or more prompt cards in canonical lifecycle stage order.",
    "",
    "Options:",
    `  ${FLAGS.JSON}              Emit structured JSON output`,
    `  ${FLAGS.REPO} <path>       Path to an agent-prompts repository checkout`,
    `  ${FLAGS.HELP_SHORT}, ${FLAGS.HELP}          Show this help`,
  ].join("\n");
}

function buildVocabHelp(): string {
  return [
    `Usage: ${CLI_NAME} vocab <slug...> [options]`,
    "",
    "Render one or more vocabulary slices as terms, a checklist, or raw URLs.",
    "",
    "Options:",
    `  ${FLAGS.FORMAT} <mode>     Output format (${VOCAB_FORMATS.join("|")}; default: ${DEFAULT_VOCAB_FORMAT})`,
    `  ${FLAGS.PURPOSE} <id>      What the agent should do with the terms (${VOCAB_PURPOSES.join("|")}; default: ${DEFAULT_VOCAB_PURPOSE})`,
    `  ${FLAGS.EXPLAINED}         Add the explanations of the terms`,
    `  ${FLAGS.REF} <pin>         Raw URL ref pin for urls format (${REF_PINS.join("|")}; default: ${DEFAULT_REF_PIN})`,
    `  ${FLAGS.JSON}              Emit structured JSON output`,
    `  ${FLAGS.REPO} <path>       Path to an agent-prompts repository checkout`,
    `  ${FLAGS.HELP_SHORT}, ${FLAGS.HELP}          Show this help`,
  ].join("\n");
}

export function buildHelpText(topic: CommandName | null): string {
  if (topic === null) return buildGlobalHelp();
  switch (topic) {
    case "help":
      return buildGlobalHelp();
    case "list":
      return buildListHelp();
    case "catalog":
      return buildCatalogHelp();
    case "compose":
      return buildComposeHelp();
    case "card":
      return buildCardHelp();
    case "vocab":
      return buildVocabHelp();
  }
}
