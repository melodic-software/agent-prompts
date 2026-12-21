import type {
  EffectiveSettings,
  ParamValuesMap,
  Profile,
  PromptItem,
  SessionOverrides,
} from "./types.ts";

export function sameStringList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((v, idx) => v === b[idx]);
}

export function getParamValue(
  item: PromptItem,
  name: string,
  paramValues: ParamValuesMap,
  profile: Profile,
  sessionOverrides: SessionOverrides,
): string {
  const saved = paramValues[item.slug]?.[name];
  if (saved !== undefined) return saved;
  if (name === "SCOPE") {
    const effScope = (sessionOverrides.scope ?? profile.defaultScope).trim();
    if (effScope) return effScope;
  }
  return item.params.find((p) => p.name === name)?.default ?? "";
}

export function renderParameterizedBody(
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
    if (p.name === "DELIVERY_MODE") valueMap.set(p.name, effective.deliveryMode);
    else if (p.name === "HARNESS_OVERLAY") {
      valueMap.set(
        p.name,
        effective.harness === "auto" ? "auto" : `harnesses/${effective.harness}.md`,
      );
    } else {
      valueMap.set(p.name, getParamValue(item, p.name, paramValues, profile, sessionOverrides));
    }
  }

  let inParams = false;
  let result = raw
    .split("\n")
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

  for (const [key, value] of valueMap.entries()) result = result.replaceAll(`{{${key}}}`, value);
  return result.trim();
}

const DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE =
  "Apply these operating rules to the active work in this session and all subsequent turns. On an existing session, preserve verified progress and settled decisions and continue without restarting; on a fresh session with no active task yet, acknowledge readiness briefly and await the next instruction without inventing work.";

const GENERAL_EMPTY_TASK_DIRECTIVES: Record<string, string> = {
  "apply-to-session": DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE,
  "audit-repo":
    "Run a read-only, impact-ranked audit of the current repository covering friction, hotspots, overengineering, duplication, weak or tautological tests, embedded scripts or mixed formats, brittle cross-boundary paths, style/template drift, unjustified suppressions, performance/token/hook bottlenecks, dead code, missing determinism, and rule gaps. Make no edits until findings are approved.",
};

export function resolveGeneralTaskSection(
  item: PromptItem,
  paramValues: ParamValuesMap,
  profile: Profile,
  sessionOverrides: SessionOverrides,
): string {
  const brief = getParamValue(item, "TASK_BRIEF", paramValues, profile, sessionOverrides).trim();
  if (brief) return brief;
  const mode = getParamValue(item, "EMPTY_TASK_MODE", paramValues, profile, sessionOverrides);
  if (mode.trim() === "omit") return "";
  return GENERAL_EMPTY_TASK_DIRECTIVES[mode.trim()] ?? DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE;
}

export function stripStandalonePlaceholderFooter(standalone: string): string {
  const withoutFooter = standalone.replace(/\n+(?:---\n+)?## Overrides[\s\S]*$/, "");
  if (withoutFooter !== standalone) return withoutFooter.trim();
  const taskIdx = standalone.lastIndexOf("\n## Task");
  return taskIdx > 0 ? standalone.slice(0, taskIdx).trim() : standalone.trim();
}

export function extractGroundingAnchor(standalone: string): string {
  const match = /\n## Grounding Anchor\b[\s\S]*$/.exec(standalone);
  return match ? match[0].trim() : "";
}

export function appendGroundingAnchor(body: string, anchor: string): string {
  const trimmed = body.trim();
  if (!anchor || /^## Grounding Anchor\b/m.test(trimmed)) return trimmed;
  return `${trimmed}\n\n---\n\n${anchor}`;
}

export function applyStandaloneEffectiveDefaults(
  standalone: string,
  effective: EffectiveSettings,
): string {
  let baseDoc = standalone
    .trim()
    .replace(/-\s*`DELIVERY_MODE`:\s*`[^`]+`/, `- \`DELIVERY_MODE\`: \`${effective.deliveryMode}\``)
    .replace(
      /-\s*`CONTEXT_LOADING`:\s*`[^`]+`/,
      `- \`CONTEXT_LOADING\`: \`${effective.contextLoading}\``,
    );
  if (effective.scope.trim()) {
    baseDoc = baseDoc.replace(/-\s*`SCOPE`:.*$/m, `- \`SCOPE\`: \`${effective.scope.trim()}\``);
  }
  return baseDoc;
}
