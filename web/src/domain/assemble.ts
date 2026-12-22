import {
  appendGroundingAnchor,
  applyStandaloneEffectiveDefaults,
  extractGroundingAnchor,
  getParamValue,
  renderParameterizedBody,
  resolveGeneralTaskSection,
  stripStandalonePlaceholderFooter,
} from "./assembleHelpers.ts";
import { EMPTY_SESSION_OVERRIDES, resolveEffectiveSettings } from "./effectiveSettings.ts";
import {
  buildStageContextBlock,
  extractRootCoreInline,
  findCodingStyleDoc,
  resolveStageRuleDocs,
} from "./lifecycleStages.ts";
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
  resolveVocabDocs,
} from "./vocabulary.ts";

export { getParamValue } from "./assembleHelpers.ts";
export { EMPTY_SESSION_OVERRIDES, resolveEffectiveSettings };

interface AssemblyContext {
  readonly manifest: Manifest;
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly sessionOverrides: SessionOverrides;
  readonly paramValues: ParamValuesMap;
  readonly effective: EffectiveSettings;
  readonly stageRuleDocs: readonly RuleDoc[];
  readonly stageContextBlock: string;
  readonly codingStyleDoc: RuleDoc | null;
  readonly vocabDocs: readonly VocabDoc[];
  readonly explicitVocabs: boolean;
  readonly adapterObj: Manifest["adapters"][string] | null;
  readonly taskOverlay: string | null;
  readonly availableOverlays: readonly string[];
  readonly isOverrideSlot: boolean;
  readonly hasProfileBody: boolean;
  readonly hasProfileUrl: boolean;
  readonly profileActive: boolean;
  readonly steItem: PromptItem | undefined;
  readonly applyVoiceSte: boolean;
}

const COMPACT_EXCLUDED_PARAMS = new Set([
  "HARNESS_OVERLAY",
  "DELIVERY_MODE",
  "TASK_BRIEF",
  "EMPTY_TASK_MODE",
]);

function buildDefaultsBlock(effective: EffectiveSettings): string {
  const defs = [
    "## Defaults",
    "",
    `- \`DELIVERY_MODE\`: \`${effective.deliveryMode}\` (\`end-to-end\` = autonomous through merge and live post-merge check; \`ask-before-merge\` = through PR and green checks then ask before merge; \`ask-before-commit\` = verify locally then ask before commit/push/PR; \`read-only\` = zero edits)`,
    `- \`CONTEXT_LOADING\`: \`${effective.contextLoading}\` (\`progressive\` = on-demand verbatim reads; \`exhaustive\` = enumerate and read 100% of scoped files verbatim with an \`N/N\` coverage manifest marking gaps \`UNVERIFIED\`)`,
  ];
  if (effective.scope.trim()) defs.push(`- \`SCOPE\`: \`${effective.scope.trim()}\``);
  return defs.join("\n");
}

function buildTaskOnlyPrompt(ctx: AssemblyContext): string {
  const { manifest, item, profile, sessionOverrides, paramValues, effective, taskOverlay } = ctx;
  let body: string;
  if (item.kind === "general") {
    const baseDoc = stripStandalonePlaceholderFooter(
      applyStandaloneEffectiveDefaults(manifest.standalone, effective),
    );
    const taskBody = resolveGeneralTaskSection(item, paramValues, profile, sessionOverrides);
    const parts = [baseDoc];
    if (ctx.stageContextBlock) parts.push(ctx.stageContextBlock);
    if (taskBody) parts.push(`## Task\n\n${taskBody}`);
    body = parts.join("\n\n---\n\n");
  } else {
    const rawText = renderParameterizedBody(
      item,
      effective,
      paramValues,
      profile,
      sessionOverrides,
    );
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
  const { item, effective, taskOverlay, availableOverlays, isOverrideSlot } = ctx;
  if (item.kind === "workflow") {
    lines.push(`- Workflow: ${base}/${item.primaryPath}`);
    return;
  }
  if (item.kind !== "task" || item.isLocal) return;

  const label = isOverrideSlot && effective.wrapperOn ? "Override" : "Task";
  lines.push(`- ${label}: ${base}/${item.primaryPath}`);
  if (taskOverlay) {
    lines.push(`- Harness overlay: ${base}/tasks/${item.slug}/harnesses/${effective.harness}.md`);
  } else if (effective.harness === "auto" && availableOverlays.length > 0) {
    lines.push(
      `- Task harness overlay (auto-detect): if running in [${availableOverlays.join(", ")}], also fetch ${base}/tasks/${item.slug}/harnesses/<runtime-slug>.md`,
    );
  }
  for (const ref of item.references) lines.push(`- Reference: ${base}/${ref.path}`);
}

function appendCompactSources(lines: string[], ctx: AssemblyContext, base: string): void {
  const { manifest, effective, adapterObj } = ctx;
  if (effective.wrapperOn) {
    lines.push(`- Rules: ${base}/prompts/ROOT.md`, `- Prompts base: ${base}/prompts`);
    for (const ruleDoc of ctx.stageRuleDocs) {
      lines.push(`- Stage module: ${base}/${ruleDoc.path}`);
    }
  }
  if (adapterObj) {
    lines.push(`- Adapter: ${base}/${adapterObj.path}`);
  } else if (effective.wrapperOn) {
    const slugs = Object.keys(manifest.adapters).join(", ");
    lines.push(
      `- Adapter (auto-detect): if running in one of [${slugs}], also fetch ${base}/adapters/<runtime-slug>.md`,
    );
  }
  appendCompactTaskSources(lines, ctx, base);
  for (const vocab of ctx.vocabDocs) {
    if (!vocab.isLocal && vocab.path) lines.push(`- Vocabulary: ${base}/${vocab.path}`);
  }
}

function appendCompactParamsAndTask(lines: string[], ctx: AssemblyContext): void {
  const { item, profile, sessionOverrides, paramValues, effective, isOverrideSlot } = ctx;
  const customParams = item.params.filter(
    (p) =>
      !COMPACT_EXCLUDED_PARAMS.has(p.name) &&
      getParamValue(item, p.name, paramValues, profile, sessionOverrides) !== p.default,
  );
  if (customParams.length > 0) {
    lines.push("", "## Parameters", "");
    for (const p of customParams) {
      lines.push(
        `- \`${p.name}\`: \`${getParamValue(item, p.name, paramValues, profile, sessionOverrides)}\``,
      );
    }
  }
  if (ctx.stageContextBlock) lines.push("", ctx.stageContextBlock);
  if (item.kind === "general") {
    const taskBody = resolveGeneralTaskSection(item, paramValues, profile, sessionOverrides);
    if (taskBody) lines.push("", "## Task", "", taskBody);
  } else if (item.kind === "workflow") {
    const brief = getParamValue(item, "TASK_BRIEF", paramValues, profile, sessionOverrides).trim();
    if (brief) lines.push("", "## Task", "", brief);
  } else if (item.isLocal) {
    lines.push(
      "",
      isOverrideSlot ? "## Local override" : "## Task",
      "",
      renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides),
    );
  }
}

function buildCompactPrompt(ctx: AssemblyContext): string {
  const { manifest, profile, effective, profileActive, hasProfileUrl, hasProfileBody } = ctx;
  const base = rawBaseUrl(manifest, effective.refPin);
  const lines = [
    "Fetch and follow verbatim (complete raw text, no summarization or filtering; prefer raw HTTP retrieval over summarizing web tools, and report any unloaded or summarized file):",
    "",
  ];
  appendCompactSources(lines, ctx, base);
  if (ctx.codingStyleDoc) {
    lines.push(`- Coding style override: ${base}/${ctx.codingStyleDoc.path}`);
  }
  if (ctx.applyVoiceSte && ctx.steItem) {
    lines.push(`- Voice override: ${base}/${ctx.steItem.primaryPath}`);
  }
  if (profileActive && hasProfileUrl) lines.push(`- Profile overrides: ${profile.url.trim()}`);

  lines.push("", "---", "", "## Overrides", "");
  lines.push(`- \`DELIVERY_MODE\`: \`${effective.deliveryMode}\``);
  lines.push(`- \`CONTEXT_LOADING\`: \`${effective.contextLoading}\``);
  if (effective.scope.trim()) lines.push(`- \`SCOPE\`: \`${effective.scope.trim()}\``);
  if (profileActive && hasProfileBody && !(profile.optInDeploy && hasProfileUrl)) {
    lines.push("", profile.body.trim());
  }

  appendCompactParamsAndTask(lines, ctx);
  const localVocabs = ctx.vocabDocs.filter((v) => v.isLocal || !v.path);
  if (localVocabs.length > 0) {
    lines.push("", "---", "", buildVocabLocalFallbackSection(localVocabs));
  }
  return lines.join("\n").trim();
}

function buildInlineOverrides(ctx: AssemblyContext): string[] {
  const { item, profile, sessionOverrides, paramValues, effective, isOverrideSlot } = ctx;
  const blocks: string[] = [];
  if (ctx.profileActive) {
    if (ctx.hasProfileBody) blocks.push(profile.body.trim());
    else if (ctx.hasProfileUrl) {
      blocks.push(`Fetch and apply profile overrides verbatim from: ${profile.url.trim()}`);
    }
  }
  if (ctx.codingStyleDoc) blocks.push(ctx.codingStyleDoc.content.trim());
  if (ctx.applyVoiceSte && ctx.steItem?.verbatimMd) blocks.push(ctx.steItem.verbatimMd.trim());
  if (item.kind !== "general" && isOverrideSlot && effective.wrapperOn) {
    blocks.push(renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides));
  }
  return blocks;
}

function appendInlineWrapperSections(sections: string[], ctx: AssemblyContext): void {
  const { manifest, effective, stageRuleDocs } = ctx;
  if (!effective.wrapperOn) {
    sections.push(buildDefaultsBlock(effective));
    return;
  }
  if (effective.lifecycleStage === "auto") {
    sections.push(
      stripStandalonePlaceholderFooter(
        applyStandaloneEffectiveDefaults(manifest.standalone, effective),
      ),
    );
    return;
  }
  sections.push(buildDefaultsBlock(effective));
  const rootCore = extractRootCoreInline(manifest);
  if (rootCore) sections.push(rootCore);
  for (const ruleDoc of stageRuleDocs) sections.push(ruleDoc.content.trim());
}

function buildInlinePrompt(ctx: AssemblyContext): string {
  const { item, profile, sessionOverrides, paramValues, effective } = ctx;
  const sections: string[] = [];
  appendInlineWrapperSections(sections, ctx);
  if (ctx.adapterObj) {
    sections.push(`## Harness adapter (${effective.harness})\n\n${ctx.adapterObj.content.trim()}`);
  }
  const overrideBlocks = buildInlineOverrides(ctx);
  if (overrideBlocks.length > 0) sections.push(`## Overrides\n\n${overrideBlocks.join("\n\n")}`);
  if (ctx.stageContextBlock) sections.push(ctx.stageContextBlock);

  if (item.kind === "general") {
    const taskBody = resolveGeneralTaskSection(item, paramValues, profile, sessionOverrides);
    if (taskBody) sections.push(`## Task\n\n${taskBody}`);
  } else if (!(ctx.isOverrideSlot && effective.wrapperOn)) {
    const body = renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides);
    sections.push(`## Task\n\n${body}`);
  }
  if (ctx.vocabDocs.length > 0) sections.push(buildVocabInlineSection(ctx.vocabDocs));
  if (ctx.taskOverlay) {
    sections.push(`## Task harness overlay (${effective.harness})\n\n${ctx.taskOverlay.trim()}`);
  }
  for (const ref of item.references) {
    sections.push(`## Reference (${ref.path})\n\n${ref.content.trim()}`);
  }
  return sections.join("\n\n---\n\n").trim();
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
  const codingStyleDoc = effective.codingStyleOn ? findCodingStyleDoc(manifest) : null;
  const vocabDocs =
    options.vocabDocs ?? resolveVocabDocs(manifest.vocabularies ?? [], effective.vocabSlugs);
  const hasProfileBody = profile.body.trim().length > 0;
  const hasProfileUrl = profile.url.trim().length > 0;
  const steItem = manifest.prompts.find((p) => p.slug === "apply-simplified-technical-english");
  const ctx: AssemblyContext = {
    manifest,
    item,
    profile,
    sessionOverrides,
    paramValues,
    effective,
    stageRuleDocs,
    stageContextBlock,
    codingStyleDoc,
    vocabDocs,
    explicitVocabs: sessionOverrides.vocabs !== null,
    adapterObj:
      effective.harness === "auto" ? null : (manifest.adapters[effective.harness] ?? null),
    taskOverlay: effective.harness === "auto" ? null : (item.harnesses[effective.harness] ?? null),
    availableOverlays: Object.keys(item.harnesses),
    isOverrideSlot: item.slot.toLowerCase().includes("override"),
    hasProfileBody,
    hasProfileUrl,
    profileActive: overridesOn && (hasProfileBody || hasProfileUrl),
    steItem,
    applyVoiceSte: Boolean(effective.voiceSteOn && steItem && item.slug !== steItem.slug),
  };

  const anchor = extractGroundingAnchor(manifest.standalone);
  if (effective.outputMode === "task-only") {
    return { text: appendGroundingAnchor(buildTaskOnlyPrompt(ctx), anchor), effective };
  }
  if (effective.outputMode === "compact") {
    return { text: appendGroundingAnchor(buildCompactPrompt(ctx), anchor), effective };
  }
  return { text: appendGroundingAnchor(buildInlinePrompt(ctx), anchor), effective };
}
