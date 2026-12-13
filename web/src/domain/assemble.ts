import { rawBaseUrl } from "./sources.ts";
import type {
  AssembledPrompt,
  DeliveryMode,
  EffectiveSettings,
  Manifest,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
} from "./types.ts";

export const EMPTY_SESSION_OVERRIDES: SessionOverrides = {
  wrapperOn: null,
  outputMode: null,
  deliveryMode: null,
  contextLoading: null,
  scope: null,
  harness: null,
  voiceSteOn: null,
  refPin: "main",
};

export function getParamValue(
  item: PromptItem,
  name: string,
  paramValues: ParamValuesMap,
  profile: Profile,
  sessionOverrides: SessionOverrides,
): string {
  const savedForSlug = paramValues[item.slug];
  if (savedForSlug && savedForSlug[name] !== undefined) {
    return savedForSlug[name];
  }
  if (name === "SCOPE") {
    const effScope = sessionOverrides.scope ?? profile.defaultScope;
    if (effScope.trim()) return effScope.trim();
  }
  const spec = item.params.find((p) => p.name === name);
  return spec ? spec.default : "";
}

function isDeliveryMode(value: string): value is DeliveryMode {
  return (
    value === "ask-before-merge" ||
    value === "end-to-end" ||
    value === "ask-before-commit" ||
    value === "read-only"
  );
}

export function resolveEffectiveSettings(
  item: PromptItem,
  profile: Profile,
  sessionOverrides: SessionOverrides,
  paramValues: ParamValuesMap,
): EffectiveSettings {
  const wrapperOn = sessionOverrides.wrapperOn ?? profile.wrapperOn;
  const outputMode = sessionOverrides.outputMode ?? profile.outputMode;
  const contextLoading = sessionOverrides.contextLoading ?? profile.contextLoading;
  const harness = sessionOverrides.harness ?? profile.harness;
  const voiceSteOn = sessionOverrides.voiceSteOn ?? profile.voiceSteOn;
  const scope = sessionOverrides.scope ?? profile.defaultScope;

  const taskDeliverySpec = item.params.find((p) => p.name === "DELIVERY_MODE");
  const savedTaskDelivery = paramValues[item.slug]?.DELIVERY_MODE;

  let deliveryMode: DeliveryMode = profile.deliveryMode;
  let deliverySource = "profile default";

  if (sessionOverrides.deliveryMode !== null) {
    deliveryMode = sessionOverrides.deliveryMode;
    deliverySource = "session override";
  } else if (
    taskDeliverySpec &&
    savedTaskDelivery !== undefined &&
    isDeliveryMode(savedTaskDelivery)
  ) {
    deliveryMode = savedTaskDelivery;
    deliverySource = "task parameter";
  } else if (
    profile.builtin &&
    taskDeliverySpec &&
    isDeliveryMode(taskDeliverySpec.default) &&
    profile.deliveryMode === "ask-before-merge"
  ) {
    deliveryMode = taskDeliverySpec.default;
    deliverySource = "task default";
  }

  const baselineDelivery =
    profile.builtin && taskDeliverySpec && isDeliveryMode(taskDeliverySpec.default)
      ? taskDeliverySpec.default
      : profile.deliveryMode;

  const isModifiedFromProfile =
    wrapperOn !== profile.wrapperOn ||
    outputMode !== profile.outputMode ||
    deliveryMode !== baselineDelivery ||
    contextLoading !== profile.contextLoading ||
    scope.trim() !== profile.defaultScope.trim() ||
    harness !== profile.harness ||
    voiceSteOn !== profile.voiceSteOn ||
    sessionOverrides.refPin !== "main";

  return {
    wrapperOn,
    outputMode,
    deliveryMode,
    deliverySource,
    contextLoading,
    scope,
    harness,
    voiceSteOn,
    refPin: sessionOverrides.refPin,
    isModifiedFromProfile,
  };
}

function renderParameterizedBody(
  item: PromptItem,
  effective: EffectiveSettings,
  paramValues: ParamValuesMap,
  profile: Profile,
  sessionOverrides: SessionOverrides,
): string {
  const raw = item.promptMd ?? item.verbatimMd ?? "";
  if (!raw) return "";

  if (item.kind === "workflow") {
    const brief = getParamValue(item, "TASK_BRIEF", paramValues, profile, sessionOverrides).trim();
    return brief ? `${raw.trim()}\n\n## Task brief\n\n${brief}` : raw.trim();
  }

  const valueMap = new Map<string, string>();
  for (const p of item.params) {
    if (p.name === "DELIVERY_MODE") {
      valueMap.set(p.name, effective.deliveryMode);
    } else if (p.name === "HARNESS_OVERLAY") {
      valueMap.set(
        p.name,
        effective.harness === "auto" ? "auto" : `harnesses/${effective.harness}.md`,
      );
    } else {
      valueMap.set(p.name, getParamValue(item, p.name, paramValues, profile, sessionOverrides));
    }
  }

  const lines = raw.split("\n");
  let inParams = false;
  let result = lines
    .map((ln) => {
      if (ln.startsWith("## Parameters")) {
        inParams = true;
        return ln;
      }
      if (inParams && ln.startsWith("## ")) {
        inParams = false;
        return ln;
      }
      if (inParams) {
        const matched = /^(\s*-\s*`([A-Z0-9_]+)`:\s*)`[^`]*`(.*)$/.exec(ln);
        if (matched?.[1] && matched[2] && valueMap.has(matched[2])) {
          return `${matched[1]}\`${valueMap.get(matched[2]) ?? ""}\`${matched[3] ?? ""}`;
        }
      }
      return ln;
    })
    .join("\n");

  for (const [key, value] of valueMap.entries()) {
    result = result.replaceAll(`{{${key}}}`, value);
  }
  return result.trim();
}

const DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE =
  "Apply these operating rules to the active work in this session and all subsequent turns. On an existing session, preserve verified progress and settled decisions and continue without restarting; on a fresh session with no active task yet, acknowledge readiness briefly and await the next instruction without inventing work.";

const GENERAL_EMPTY_TASK_DIRECTIVES: Record<string, string> = {
  "apply-to-session": DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE,
  "audit-repo":
    "Run a read-only, impact-ranked audit of the current repository covering friction, hotspots, overengineering, duplication, weak or tautological tests, embedded scripts or mixed formats, brittle cross-boundary paths, style/template drift, unjustified suppressions, performance/token/hook bottlenecks, dead code, missing determinism, and rule gaps. Make no edits until findings are approved.",
};

function resolveGeneralTaskSection(
  item: PromptItem,
  paramValues: ParamValuesMap,
  profile: Profile,
  sessionOverrides: SessionOverrides,
): string {
  const brief = getParamValue(item, "TASK_BRIEF", paramValues, profile, sessionOverrides).trim();
  if (brief) return brief;
  const mode = getParamValue(
    item,
    "EMPTY_TASK_MODE",
    paramValues,
    profile,
    sessionOverrides,
  ).trim();
  if (mode === "omit") return "";
  return GENERAL_EMPTY_TASK_DIRECTIVES[mode] ?? DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE;
}

function stripStandalonePlaceholderFooter(standalone: string): string {
  const withoutFooter = standalone.replace(/\n+(?:---\n+)?## Overrides[\s\S]*$/, "");
  if (withoutFooter !== standalone) return withoutFooter.trim();
  const taskIdx = standalone.lastIndexOf("\n## Task");
  return taskIdx > 0 ? standalone.slice(0, taskIdx).trim() : standalone.trim();
}

function applyStandaloneEffectiveDefaults(
  standalone: string,
  effective: EffectiveSettings,
): string {
  let baseDoc = standalone.trim();
  baseDoc = baseDoc.replace(
    /-\s*`DELIVERY_MODE`:\s*`[^`]+`/,
    `- \`DELIVERY_MODE\`: \`${effective.deliveryMode}\``,
  );
  baseDoc = baseDoc.replace(
    /-\s*`CONTEXT_LOADING`:\s*`[^`]+`/,
    `- \`CONTEXT_LOADING\`: \`${effective.contextLoading}\``,
  );
  if (effective.scope.trim()) {
    baseDoc = baseDoc.replace(/-\s*`SCOPE`:.*$/m, `- \`SCOPE\`: \`${effective.scope.trim()}\``);
  }
  return baseDoc;
}

export function buildAssembledPrompt(options: {
  readonly manifest: Manifest;
  readonly item: PromptItem;
  readonly profile: Profile;
  readonly overridesOn: boolean;
  readonly sessionOverrides: SessionOverrides;
  readonly paramValues: ParamValuesMap;
}): AssembledPrompt {
  const { manifest, item, profile, overridesOn, sessionOverrides, paramValues } = options;
  const effective = resolveEffectiveSettings(item, profile, sessionOverrides, paramValues);
  const adapterObj =
    effective.harness === "auto" ? null : (manifest.adapters[effective.harness] ?? null);
  const taskOverlay =
    effective.harness === "auto" ? null : (item.harnesses[effective.harness] ?? null);
  const availableOverlays = Object.keys(item.harnesses);
  const isOverrideSlot = item.slot.toLowerCase().includes("override");
  const hasProfileBody = profile.body.trim().length > 0;
  const hasProfileUrl = profile.url.trim().length > 0;
  const profileActive = overridesOn && (hasProfileBody || hasProfileUrl);
  const steItem = manifest.prompts.find((p) => p.slug === "apply-simplified-technical-english");
  const applyVoiceSte = Boolean(effective.voiceSteOn && steItem && item.slug !== steItem.slug);

  if (effective.outputMode === "task-only") {
    if (item.kind === "general") {
      let baseDoc = stripStandalonePlaceholderFooter(
        applyStandaloneEffectiveDefaults(manifest.standalone, effective),
      );
      const taskBody = resolveGeneralTaskSection(item, paramValues, profile, sessionOverrides);
      if (taskBody) {
        baseDoc = `${baseDoc}\n\n---\n\n## Task\n\n${taskBody}`;
      }
      return { text: baseDoc, effective };
    }
    let rawText = renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides);
    if (taskOverlay) {
      rawText += `\n\n## Harness overlay (${effective.harness})\n\n${taskOverlay.trim()}`;
    }
    return { text: rawText, effective };
  }

  if (effective.outputMode === "compact") {
    const base = rawBaseUrl(manifest, effective.refPin);
    const lines = [
      "Fetch and follow verbatim (complete raw text, no summarization or filtering; prefer raw HTTP retrieval over summarizing web tools, and report any unloaded or summarized file):",
      "",
    ];
    if (effective.wrapperOn) {
      lines.push(`- Rules: ${base}/prompts/ROOT.md`);
      lines.push(`- Prompts base: ${base}/prompts`);
    }
    if (adapterObj) {
      lines.push(`- Adapter: ${base}/${adapterObj.path}`);
    } else if (effective.wrapperOn) {
      const slugs = Object.keys(manifest.adapters).join(", ");
      lines.push(
        `- Adapter (auto-detect): if running in one of [${slugs}], also fetch ${base}/adapters/<runtime-slug>.md`,
      );
    }

    if (item.kind === "workflow") {
      lines.push(`- Workflow: ${base}/${item.primaryPath}`);
    } else if (item.kind === "task" && !item.isLocal) {
      const label = isOverrideSlot && effective.wrapperOn ? "Override" : "Task";
      lines.push(`- ${label}: ${base}/${item.primaryPath}`);
      if (taskOverlay) {
        lines.push(
          `- Harness overlay: ${base}/tasks/${item.slug}/harnesses/${effective.harness}.md`,
        );
      } else if (effective.harness === "auto" && availableOverlays.length > 0) {
        lines.push(
          `- Task harness overlay (auto-detect): if running in [${availableOverlays.join(", ")}], also fetch ${base}/tasks/${item.slug}/harnesses/<runtime-slug>.md`,
        );
      }
      for (const ref of item.references) lines.push(`- Reference: ${base}/${ref.path}`);
    }

    if (applyVoiceSte && steItem) lines.push(`- Voice override: ${base}/${steItem.primaryPath}`);
    if (profileActive && hasProfileUrl) lines.push(`- Profile overrides: ${profile.url.trim()}`);

    lines.push("", "---", "", "## Overrides", "");
    lines.push(`- \`DELIVERY_MODE\`: \`${effective.deliveryMode}\``);
    lines.push(`- \`CONTEXT_LOADING\`: \`${effective.contextLoading}\``);
    if (effective.scope.trim()) lines.push(`- \`SCOPE\`: \`${effective.scope.trim()}\``);
    if (profileActive && hasProfileBody && !(profile.optInDeploy && hasProfileUrl)) {
      lines.push("", profile.body.trim());
    }

    const customParams = item.params.filter((p) => {
      if (
        p.name === "HARNESS_OVERLAY" ||
        p.name === "DELIVERY_MODE" ||
        p.name === "TASK_BRIEF" ||
        p.name === "EMPTY_TASK_MODE"
      ) {
        return false;
      }
      return getParamValue(item, p.name, paramValues, profile, sessionOverrides) !== p.default;
    });
    if (customParams.length > 0) {
      lines.push("", "## Parameters", "");
      for (const p of customParams) {
        lines.push(
          `- \`${p.name}\`: \`${getParamValue(item, p.name, paramValues, profile, sessionOverrides)}\``,
        );
      }
    }

    if (item.kind === "general") {
      const taskBody = resolveGeneralTaskSection(item, paramValues, profile, sessionOverrides);
      if (taskBody) lines.push("", "## Task", "", taskBody);
    } else if (item.kind === "workflow") {
      const brief = getParamValue(
        item,
        "TASK_BRIEF",
        paramValues,
        profile,
        sessionOverrides,
      ).trim();
      if (brief) lines.push("", "## Task", "", brief);
    } else if (item.isLocal) {
      lines.push(
        "",
        isOverrideSlot ? "## Local override" : "## Task",
        "",
        renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides),
      );
    }
    return { text: lines.join("\n").trim(), effective };
  }

  const sections: string[] = [];
  if (effective.wrapperOn) {
    const baseDoc = stripStandalonePlaceholderFooter(
      applyStandaloneEffectiveDefaults(manifest.standalone, effective),
    );
    sections.push(baseDoc);
  } else {
    const defs = [
      "## Defaults",
      "",
      `- \`DELIVERY_MODE\`: \`${effective.deliveryMode}\``,
      `- \`CONTEXT_LOADING\`: \`${effective.contextLoading}\``,
    ];
    if (effective.scope.trim()) defs.push(`- \`SCOPE\`: \`${effective.scope.trim()}\``);
    sections.push(defs.join("\n"));
  }

  if (adapterObj) {
    sections.push(`## Harness adapter (${effective.harness})\n\n${adapterObj.content.trim()}`);
  }

  const overrideBlocks: string[] = [];
  if (profileActive) {
    if (hasProfileBody) overrideBlocks.push(profile.body.trim());
    else if (hasProfileUrl) {
      overrideBlocks.push(`Fetch and apply profile overrides verbatim from: ${profile.url.trim()}`);
    }
  }
  if (applyVoiceSte && steItem?.verbatimMd) overrideBlocks.push(steItem.verbatimMd.trim());
  if (item.kind !== "general" && isOverrideSlot && effective.wrapperOn) {
    overrideBlocks.push(
      renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides),
    );
  }
  if (overrideBlocks.length > 0) sections.push(`## Overrides\n\n${overrideBlocks.join("\n\n")}`);

  if (item.kind === "general") {
    const taskBody = resolveGeneralTaskSection(item, paramValues, profile, sessionOverrides);
    if (taskBody) sections.push(`## Task\n\n${taskBody}`);
  } else if (!(isOverrideSlot && effective.wrapperOn)) {
    sections.push(
      `## Task\n\n${renderParameterizedBody(item, effective, paramValues, profile, sessionOverrides)}`,
    );
  }

  if (taskOverlay) {
    sections.push(`## Task harness overlay (${effective.harness})\n\n${taskOverlay.trim()}`);
  }
  for (const ref of item.references) {
    sections.push(`## Reference (${ref.path})\n\n${ref.content.trim()}`);
  }

  return { text: sections.join("\n\n---\n\n").trim(), effective };
}
