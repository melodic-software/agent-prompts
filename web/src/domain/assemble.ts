import { EMPTY_SESSION_OVERRIDES, resolveEffectiveSettings } from "./effectiveSettings.ts";
import {
  buildStageContextBlock,
  extractRootCoreInline,
  resolveStageRuleDocs,
} from "./lifecycleStages.ts";
import {
  applyStandaloneEffectiveDefaults,
  getParamValue,
  renderParameterizedBody,
  resolveGeneralTaskSection,
  stripStandalonePlaceholderFooter,
} from "./promptAssemblyRendering.ts";
import { rawBaseUrl } from "./sources.ts";
import type {
  AssembledPrompt,
  EffectiveSettings,
  Manifest,
  ParamValuesMap,
  Profile,
  PromptItem,
  RuleDoc,
  SessionOverrides,
  VocabDoc,
} from "./types.ts";
import {
  buildVocabInlineSection,
  buildVocabLocalFallbackSection,
  isRepoVocab,
  resolveVocabDocs,
} from "./vocabulary.ts";

export { getParamValue } from "./promptAssemblyRendering.ts";
export { EMPTY_SESSION_OVERRIDES };

interface AssemblyContext {
  readonly manifest: Manifest;
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly effective: EffectiveSettings;
  readonly param: (name: string) => string;
  readonly renderBody: () => string;
  readonly generalTask: () => string;
  readonly stageRuleDocs: readonly RuleDoc[];
  readonly stageContextBlock: string;
  readonly vocabDocs: readonly VocabDoc[];
  readonly explicitVocabs: boolean;
  readonly adapterObj: Manifest["adapters"][string] | null;
  readonly taskOverlay: string | null;
  readonly isOverrideSlot: boolean;
  readonly hasProfileBody: boolean;
  readonly hasProfileUrl: boolean;
  readonly voiceSteItem: PromptItem | null;
}

const STE_PROMPT_SLUG = "apply-simplified-technical-english";

const COMPACT_EXCLUDED_PARAMS = new Set([
  "HARNESS_OVERLAY",
  "DELIVERY_MODE",
  "TASK_BRIEF",
  "EMPTY_TASK_MODE",
  "SCOPE",
]);

function buildDefaultsBlock(standalone: string, effective: EffectiveSettings): string {
  const [defaults = ""] = applyStandaloneEffectiveDefaults(standalone, effective).split(
    /\n(?=## )/,
  );
  return defaults.trim();
}

function buildTaskOnlyPrompt(ctx: AssemblyContext): string {
  const { manifest, item, effective, taskOverlay } = ctx;
  let body: string;
  if (item.kind === "general") {
    const baseDoc = stripStandalonePlaceholderFooter(
      applyStandaloneEffectiveDefaults(manifest.composerStarters.standalone.content, effective),
    );
    const taskBody = ctx.generalTask();
    const parts = [baseDoc];
    if (ctx.stageContextBlock) parts.push(ctx.stageContextBlock);
    if (taskBody) parts.push(`## Task\n\n${taskBody}`);
    body = parts.join("\n\n---\n\n");
  } else {
    const rawText = ctx.renderBody();
    body = taskOverlay
      ? `${rawText}\n\n## Harness overlay (${effective.harness})\n\n${taskOverlay.trim()}`
      : rawText;
    if (ctx.stageContextBlock) body = `${ctx.stageContextBlock}\n\n---\n\n${body}`;
  }
  if (ctx.explicitVocabs && ctx.vocabDocs.length > 0) {
    return `${body}\n\n---\n\n${buildVocabInlineSection(ctx.vocabDocs)}`;
  }
  return body;
}

function appendCompactTaskSources(lines: string[], ctx: AssemblyContext, base: string): void {
  const { item, effective, taskOverlay, isOverrideSlot } = ctx;
  if (item.kind === "workflow") {
    lines.push(`- Workflow: ${base}/${item.primaryPath}`);
    return;
  }
  if (item.kind !== "task" || item.isLocal) return;

  const availableOverlays = Object.keys(item.harnesses);
  const label = isOverrideSlot && effective.wrapperOn ? "Override" : "Task";
  lines.push(`- ${label}: ${base}/${item.primaryPath}`);
  if (taskOverlay) {
    lines.push(`- Harness overlay: ${base}/tasks/${item.slug}/harnesses/${effective.harness}.md`);
  } else if (effective.harness === "auto" && availableOverlays.length > 0) {
    lines.push(
      `- Task harness overlay (auto-detect): if running in [${availableOverlays.join(", ")}], also fetch \`${base}/tasks/${item.slug}/harnesses/<runtime-slug>.md\``,
    );
  }
}

function appendCompactSources(lines: string[], ctx: AssemblyContext, base: string): void {
  const { effective, adapterObj } = ctx;
  if (effective.wrapperOn) {
    lines.push(`- Rules: ${base}/prompts/ROOT.md`, `- Prompts base: \`${base}/prompts\``);
    for (const ruleDoc of ctx.stageRuleDocs) {
      lines.push(`- Stage module: ${base}/${ruleDoc.path}`);
    }
  }
  if (adapterObj) {
    lines.push(`- Adapter: ${base}/${adapterObj.path}`);
  }
  appendCompactTaskSources(lines, ctx, base);
  for (const vocab of ctx.vocabDocs) {
    if (isRepoVocab(vocab)) lines.push(`- Vocabulary: ${base}/${vocab.path}`);
  }
}

function appendCompactParamsAndTask(lines: string[], ctx: AssemblyContext): void {
  const { item, effective, isOverrideSlot } = ctx;
  const customParams = item.params
    .filter((p) => !COMPACT_EXCLUDED_PARAMS.has(p.name))
    .map((p) => ({ name: p.name, default: p.default, value: ctx.param(p.name) }))
    .filter((p) => p.value !== p.default);
  if (customParams.length > 0) {
    lines.push("", "## Parameters", "");
    for (const p of customParams) lines.push(`- \`${p.name}\`: \`${p.value}\``);
  }
  if (ctx.stageContextBlock) lines.push("", ctx.stageContextBlock);
  if (item.kind === "general") {
    const taskBody = ctx.generalTask();
    if (taskBody) lines.push("", "## Task", "", taskBody);
  } else if (item.kind === "workflow") {
    const brief = ctx.param("TASK_BRIEF").trim();
    if (brief) lines.push("", "## Task", "", brief);
  } else if (item.isLocal) {
    const heading = isOverrideSlot && effective.wrapperOn ? "## Local override" : "## Task";
    lines.push("", heading, "", ctx.renderBody());
  }
}

function resolveCompactScope(ctx: AssemblyContext): string {
  const spec = ctx.item.params.find((param) => param.name === "SCOPE");
  const profileScope = ctx.effective.scope.trim();
  if (!spec) return profileScope;
  const scope = ctx.param("SCOPE").trim();
  return profileScope || scope !== spec.default ? scope : "";
}

const COMPACT_FETCH_DIRECTIVE =
  "Fetch and follow verbatim (complete raw text, no summarization or filtering; prefer raw HTTP retrieval over summarizing web tools, and report any unloaded or summarized file):";

function buildCompactPrompt(ctx: AssemblyContext): string {
  const { manifest, profile, effective, hasProfileUrl, hasProfileBody } = ctx;
  const base = rawBaseUrl(manifest, effective.refPin);
  const sources: string[] = [];
  appendCompactSources(sources, ctx, base);
  if (ctx.voiceSteItem) sources.push(`- Voice override: ${base}/${ctx.voiceSteItem.primaryPath}`);
  if (hasProfileUrl) sources.push(`- Profile overrides: ${profile.url.trim()}`);
  const lines = sources.length > 0 ? [COMPACT_FETCH_DIRECTIVE, "", ...sources, "", "---", ""] : [];

  lines.push("## Overrides", "");
  const defaultLines = buildDefaultsBlock(
    manifest.composerStarters.standalone.content,
    effective,
  ).split("\n");
  const settingLine = (name: string, value: string): string =>
    defaultLines.find((line) => line.startsWith(`- \`${name}\`:`)) ?? `- \`${name}\`: \`${value}\``;
  lines.push(settingLine("DELIVERY_MODE", effective.deliveryMode));
  if (effective.contextLoading !== "progressive") {
    lines.push(settingLine("CONTEXT_LOADING", effective.contextLoading));
  }
  const scope = resolveCompactScope(ctx);
  if (scope) lines.push(`- \`SCOPE\`: \`${scope}\``);
  if (hasProfileBody && !(profile.optInDeploy && hasProfileUrl)) {
    lines.push("", profile.body.trim());
  }

  appendCompactParamsAndTask(lines, ctx);
  const localVocabs = ctx.vocabDocs.filter((v) => !isRepoVocab(v));
  if (localVocabs.length > 0) {
    lines.push("", "---", "", buildVocabLocalFallbackSection(localVocabs));
  }
  return lines.join("\n").trim();
}

function buildInlineOverrides(ctx: AssemblyContext): string[] {
  const { item, profile, effective, isOverrideSlot } = ctx;
  const blocks: string[] = [];
  if (ctx.hasProfileBody) blocks.push(profile.body.trim());
  if (ctx.hasProfileUrl && !(profile.optInDeploy && ctx.hasProfileBody)) {
    blocks.push(`Fetch and apply profile overrides verbatim from: ${profile.url.trim()}`);
  }
  if (ctx.voiceSteItem?.verbatimMd) blocks.push(ctx.voiceSteItem.verbatimMd.trim());
  if (item.kind !== "general" && isOverrideSlot && effective.wrapperOn) {
    blocks.push(ctx.renderBody());
  }
  return blocks;
}

function appendInlineWrapperSections(sections: string[], ctx: AssemblyContext): void {
  const { manifest, effective, stageRuleDocs } = ctx;
  if (!effective.wrapperOn) {
    sections.push(buildDefaultsBlock(manifest.composerStarters.standalone.content, effective));
    return;
  }
  if (effective.lifecycleStage === "auto") {
    sections.push(
      stripStandalonePlaceholderFooter(
        applyStandaloneEffectiveDefaults(manifest.composerStarters.standalone.content, effective),
      ),
    );
    return;
  }
  sections.push(buildDefaultsBlock(manifest.composerStarters.standalone.content, effective));
  const rootCore = extractRootCoreInline(manifest);
  if (rootCore) sections.push(rootCore);
  for (const ruleDoc of stageRuleDocs) sections.push(ruleDoc.content.trim());
}

function buildInlinePrompt(ctx: AssemblyContext): string {
  const { item, effective } = ctx;
  const sections: string[] = [];
  appendInlineWrapperSections(sections, ctx);
  if (ctx.adapterObj) {
    sections.push(`## Harness adapter (${effective.harness})\n\n${ctx.adapterObj.content.trim()}`);
  }
  const overrideBlocks = buildInlineOverrides(ctx);
  if (overrideBlocks.length > 0) sections.push(`## Overrides\n\n${overrideBlocks.join("\n\n")}`);
  if (ctx.stageContextBlock) sections.push(ctx.stageContextBlock);

  if (item.kind === "general") {
    const taskBody = ctx.generalTask();
    if (taskBody) sections.push(`## Task\n\n${taskBody}`);
  } else if (!(ctx.isOverrideSlot && effective.wrapperOn)) {
    sections.push(`## Task\n\n${ctx.renderBody()}`);
  }
  if (ctx.vocabDocs.length > 0) sections.push(buildVocabInlineSection(ctx.vocabDocs));
  if (ctx.taskOverlay) {
    sections.push(`## Task harness overlay (${effective.harness})\n\n${ctx.taskOverlay.trim()}`);
  }
  return sections.join("\n\n---\n\n").trim();
}

export function supportsVoiceSte(item: PromptItem): boolean {
  return item.slug !== STE_PROMPT_SLUG;
}

function findVoiceSteItem(manifest: Manifest, item: PromptItem): PromptItem | null {
  if (!supportsVoiceSte(item)) return null;
  return manifest.prompts.find((p) => p.slug === STE_PROMPT_SLUG) ?? null;
}

export function buildAssembledPrompt(options: {
  readonly manifest: Manifest;
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly overridesOn: boolean;
  readonly sessionOverrides: SessionOverrides;
  readonly paramValues: ParamValuesMap;
  readonly vocabDocs?: readonly VocabDoc[];
}): AssembledPrompt {
  const { manifest, item, profile, overridesOn, sessionOverrides, paramValues } = options;
  const effective = resolveEffectiveSettings(item, profile, sessionOverrides, paramValues);
  const stageRuleDocs = effective.wrapperOn
    ? resolveStageRuleDocs(manifest, effective.lifecycleStage, effective.customRuleRefs)
    : [];
  const stageContextBlock = effective.wrapperOn
    ? buildStageContextBlock(effective.lifecycleStage)
    : "";
  const vocabDocs =
    options.vocabDocs ?? resolveVocabDocs(manifest.vocabularies ?? [], effective.vocabSlugs);
  const ctx: AssemblyContext = {
    manifest,
    item,
    profile,
    effective,
    param: (name) => getParamValue(item, name, paramValues, profile, sessionOverrides),
    renderBody: () =>
      renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides),
    generalTask: () => resolveGeneralTaskSection(item, paramValues, profile, sessionOverrides),
    stageRuleDocs,
    stageContextBlock,
    vocabDocs,
    explicitVocabs: sessionOverrides.vocabs !== null,
    adapterObj:
      effective.harness === "auto" ? null : (manifest.adapters[effective.harness] ?? null),
    taskOverlay: effective.harness === "auto" ? null : (item.harnesses[effective.harness] ?? null),
    isOverrideSlot: item.slot.toLowerCase().includes("override"),
    hasProfileBody: overridesOn && profile.body.trim().length > 0,
    hasProfileUrl: overridesOn && profile.url.trim().length > 0,
    voiceSteItem: effective.voiceSteOn ? findVoiceSteItem(manifest, item) : null,
  };

  if (effective.outputMode === "task-only") return { text: buildTaskOnlyPrompt(ctx), effective };
  if (effective.outputMode === "compact") return { text: buildCompactPrompt(ctx), effective };
  return { text: buildInlinePrompt(ctx), effective };
}
