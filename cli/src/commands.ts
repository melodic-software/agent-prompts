import { buildAssembledPrompt, EMPTY_SESSION_OVERRIDES } from "../../web/src/domain/assemble.ts";
import { composeCombinedCards, composeSessionAddendum } from "../../web/src/domain/cards.ts";
import { buildCatalog, hasCommit } from "../../web/src/domain/catalog.ts";
import { getEffectiveParamValue } from "../../web/src/domain/promptAssemblyRendering.ts";
import {
  createDefaultUniversalProfile,
  createGeneralSessionItem,
  GENERAL_SLUG,
  rawBaseUrl,
} from "../../web/src/domain/sources.ts";
import type {
  AssembledPrompt,
  Manifest,
  ParamSpec,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
  VocabDoc,
} from "../../web/src/domain/types.ts";
import { inForm, writeLists } from "../../web/src/domain/vocabForm.ts";
import { LEGACY_VOCAB_SLUG_ALIASES, resolveVocabDocs } from "../../web/src/domain/vocabulary.ts";
import type { CardCommand, ComposeCommand, ListCommand, VocabCommand } from "./args.ts";
import {
  AUTO_ADAPTER,
  FALLBACK_REPO_SLUG,
  FLAGS,
  GENERAL_ALIAS,
  HARNESS_OVERLAY_PARAM,
  NO_PURPOSE,
  TASK_BRIEF_PARAM,
  WORKFLOW_SLUG_PREFIX,
} from "./constants.ts";
import { runtimeError } from "./errors.ts";
import {
  formatAdapterList,
  formatCardList,
  formatCardsOutput,
  formatCatalog,
  formatComposeOutput,
  formatPromptList,
  formatVocabList,
  formatVocabOutput,
} from "./formatters.ts";

function resolvePromptItem(manifest: Manifest, rawSlug: string | null): PromptItem {
  if (rawSlug === null || rawSlug === GENERAL_ALIAS || rawSlug === GENERAL_SLUG) {
    return createGeneralSessionItem(manifest);
  }
  const exact = manifest.prompts.find((prompt) => prompt.slug === rawSlug);
  if (exact) return exact;

  const workflowSlug = `${WORKFLOW_SLUG_PREFIX}${rawSlug}`;
  const workflow = manifest.prompts.find((prompt) => prompt.slug === workflowSlug);
  if (workflow) return workflow;

  throw runtimeError(
    `Unknown prompt "${rawSlug}". Run "agent-prompts list prompts" to see available slugs.`,
  );
}

function validateAdapterSlug(manifest: Manifest, adapter: string | null): string | null {
  if (adapter === null || adapter === AUTO_ADAPTER) return adapter;
  if (Object.hasOwn(manifest.adapters, adapter)) return adapter;
  const known = Object.keys(manifest.adapters).sort((a, b) => a.localeCompare(b));
  throw runtimeError(
    `Unknown adapter "${adapter}". Available adapters: ${[AUTO_ADAPTER, ...known].join(", ")}.`,
  );
}

function resolveStrictVocabDocs(manifest: Manifest, slugs: readonly string[]): VocabDoc[] {
  const knownKeys = new Set<string>();
  for (const doc of manifest.vocabularies) {
    knownKeys.add(doc.slug);
    knownKeys.add(doc.id);
  }
  const unknown = slugs.filter((raw) => {
    const canonical = LEGACY_VOCAB_SLUG_ALIASES[raw] ?? raw;
    return !knownKeys.has(canonical);
  });
  if (unknown.length > 0) {
    throw runtimeError(
      `Unknown vocabulary slug(s): ${unknown.join(", ")}. Run "agent-prompts list vocab" to see available slugs.`,
    );
  }
  return resolveVocabDocs(manifest.vocabularies, slugs);
}

function resolveStrictCardSlugs(manifest: Manifest, slugs: readonly string[]): readonly string[] {
  const valid = new Set(manifest.cards.map((card) => card.slug));
  const unknown = slugs.filter((slug) => !valid.has(slug));
  if (unknown.length > 0) {
    throw runtimeError(
      `Unknown card slug(s): ${unknown.join(", ")}. Run "agent-prompts list cards" to see available slugs.`,
    );
  }
  return Array.from(new Set(slugs));
}

function requireCommit(manifest: Manifest): void {
  if (!hasCommit(manifest)) {
    throw runtimeError("Cannot pin URLs: no Git commit found in this checkout.");
  }
}

export function executeExportCatalogCommand(
  manifest: Manifest,
  warn: (message: string) => void,
): string {
  requireCommit(manifest);
  warnIfPlaceholderRepo(manifest, warn);
  return formatCatalog(buildCatalog(manifest));
}

export function executeListCommand(manifest: Manifest, cmd: ListCommand): string {
  switch (cmd.kind) {
    case "prompts":
      return formatPromptList(manifest.prompts, cmd.json);
    case "tasks":
      return formatPromptList(
        manifest.prompts.filter((item) => item.kind === "task"),
        cmd.json,
      );
    case "workflows":
      return formatPromptList(
        manifest.prompts.filter((item) => item.kind === "workflow"),
        cmd.json,
      );
    case "cards":
      return formatCardList(manifest.cards, cmd.json);
    case "vocab":
      return formatVocabList(manifest.vocabularies, cmd.json);
    case "adapters": {
      const adapters = Object.values(manifest.adapters)
        .map((adapter) => ({ slug: adapter.slug, path: adapter.path }))
        .sort((a, b) => a.slug.localeCompare(b.slug));
      return formatAdapterList(adapters, cmd.json);
    }
  }
}

function isClosedOptionParam(spec: ParamSpec): boolean {
  return (spec.kind === "segmented" || spec.kind === "select") && spec.options.length > 0;
}

function validateParamEntry(
  item: PromptItem,
  paramByName: ReadonlyMap<string, ParamSpec>,
  key: string,
  value: string,
): void {
  const spec = paramByName.get(key);
  if (key === HARNESS_OVERLAY_PARAM || spec?.kind === "harness") {
    throw runtimeError(
      `Parameter ${HARNESS_OVERLAY_PARAM} cannot be set via ${FLAGS.PARAM}; use ${FLAGS.ADAPTER} <slug> instead.`,
    );
  }
  if (!spec) {
    const validList = item.params
      .filter((param) => param.kind !== "harness")
      .map((param) => param.name);
    const suffix =
      validList.length > 0
        ? `Valid parameters: ${validList.join(", ")}.`
        : "This prompt does not accept any parameters.";
    throw runtimeError(`Unknown parameter "${key}" for "${item.slug}". ${suffix}`);
  }
  if (isClosedOptionParam(spec) && !spec.options.includes(value)) {
    throw runtimeError(
      `Invalid value "${value}" for parameter ${key}. Expected one of: ${spec.options.join(", ")}.`,
    );
  }
}

function validateAndBuildParams(
  item: PromptItem,
  params: Readonly<Record<string, string>>,
  task: string | null,
): ParamValuesMap {
  const paramByName = new Map(item.params.map((param) => [param.name, param]));
  for (const [key, value] of Object.entries(params)) {
    validateParamEntry(item, paramByName, key, value);
  }
  if (task !== null && !paramByName.has(TASK_BRIEF_PARAM)) {
    throw runtimeError(
      `Option ${FLAGS.TASK} applies only to general and workflow prompts (prompt "${item.slug}" does not accept ${TASK_BRIEF_PARAM}).`,
    );
  }
  const mergedParams: Record<string, string> = { ...params };
  if (task !== null) {
    mergedParams[TASK_BRIEF_PARAM] = task;
  }
  return Object.keys(mergedParams).length > 0 ? { [item.slug]: mergedParams } : {};
}

function warnIfPlaceholderRepo(
  manifest: Manifest,
  warn: (message: string) => void,
  offlineSuggestion = "",
): void {
  if (manifest.repo !== FALLBACK_REPO_SLUG) return;
  warn(
    `warning: repository slug fell back to "${FALLBACK_REPO_SLUG}" (no GitHub origin remote detected); generated raw URLs will not resolve. Configure a GitHub "origin" remote${offlineSuggestion && ` or use ${offlineSuggestion}`}.`,
  );
}

const VOICE_STE_CARD = "ste-voice";

function rejectUnusedValues(
  item: PromptItem,
  cmd: ComposeCommand,
  { effective }: AssembledPrompt,
): void {
  if (cmd.context !== null && cmd.mode === "task-only" && item.kind !== "general") {
    throw runtimeError(
      `${FLAGS.MODE} task-only holds no rules for loading context: leave out ${FLAGS.CONTEXT}.`,
    );
  }
  for (const [key, value] of Object.entries(cmd.params)) {
    const used = getEffectiveParamValue(item, key, effective, { [item.slug]: cmd.params });
    if (used !== value) {
      throw runtimeError(
        `Parameter ${key}=${value} does not fit the delivery mode ${effective.deliveryMode}.`,
      );
    }
  }
}

export function executeComposeCommand(
  manifest: Manifest,
  cmd: ComposeCommand,
  warn: (message: string) => void = () => {},
): string {
  const item = resolvePromptItem(manifest, cmd.slug);
  const harness = validateAdapterSlug(manifest, cmd.adapter);
  const vocabDocs = cmd.vocabs ? resolveStrictVocabDocs(manifest, cmd.vocabs) : null;
  const paramValues = validateAndBuildParams(item, cmd.params, cmd.task);

  const baseProfile = createDefaultUniversalProfile();
  const profile: Profile = cmd.profileUrl ? { ...baseProfile, url: cmd.profileUrl } : baseProfile;
  const overridesOn = Boolean(cmd.profileUrl);

  const sessionOverrides: SessionOverrides = {
    ...EMPTY_SESSION_OVERRIDES,
    wrapperOn: cmd.noWrapper ? false : null,
    lifecycleStage: cmd.stage,
    outputMode: cmd.mode,
    deliveryMode: cmd.delivery,
    contextLoading: cmd.context,
    scope: cmd.scope,
    harness,
    vocabs: vocabDocs ? vocabDocs.map((doc) => doc.slug) : null,
    refPin: cmd.refPin,
  };

  const assembled = buildAssembledPrompt({
    manifest,
    item,
    profile,
    overridesOn,
    sessionOverrides,
    paramValues,
    ...(vocabDocs ? { vocabDocs: inForm(vocabDocs, cmd) } : {}),
    addendum: composeSessionAddendum(
      manifest.cards,
      cmd.voiceSte ? resolveStrictCardSlugs(manifest, [VOICE_STE_CARD]) : [],
      "",
    ),
  });

  rejectUnusedValues(item, cmd, assembled);
  if (assembled.effective.outputMode === "compact") {
    if (cmd.refPin === "sha") requireCommit(manifest);
    warnIfPlaceholderRepo(manifest, warn, `${FLAGS.MODE} inline`);
  }

  return formatComposeOutput(item, assembled, cmd.json);
}

export function executeCardCommand(manifest: Manifest, cmd: CardCommand): string {
  const validSlugs = resolveStrictCardSlugs(manifest, cmd.slugs);
  const composed = composeCombinedCards(manifest.cards, validSlugs);
  return formatCardsOutput(composed, cmd.json);
}

export function executeVocabCommand(
  manifest: Manifest,
  cmd: VocabCommand,
  warn: (message: string) => void = () => {},
): string {
  const docs = resolveStrictVocabDocs(manifest, cmd.slugs);
  if (cmd.format === "urls") {
    if (cmd.refPin === "sha") requireCommit(manifest);
    warnIfPlaceholderRepo(manifest, warn, `${FLAGS.FORMAT} terms`);
  }
  const text = writeLists({
    docs,
    format: cmd.format,
    explained: cmd.explained,
    purpose: cmd.purpose === NO_PURPOSE ? null : cmd.purpose,
    rawBase: rawBaseUrl(manifest, cmd.refPin),
  });
  return formatVocabOutput(cmd.format, docs, text, cmd.json);
}
