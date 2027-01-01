import type { EffectiveSettings, ParamValuesMap, PromptItem } from "./types.ts";

export function sameStringList(a: readonly string[], b: readonly string[]): boolean {
  return a.length === b.length && a.every((v, idx) => v === b[idx]);
}

export function savedParamValue(
  item: PromptItem,
  name: string,
  paramValues: ParamValuesMap,
): string | undefined {
  const saved = paramValues[item.slug]?.[name];
  const options = item.params.find((p) => p.name === name)?.options ?? [];
  if (saved !== undefined && options.length > 0 && !options.includes(saved)) return undefined;
  return saved;
}

export function getEffectiveParamValue(
  item: PromptItem,
  name: string,
  effective: EffectiveSettings,
  paramValues: ParamValuesMap,
): string {
  if (name === "DELIVERY_MODE") return effective.deliveryMode;
  if (name === "OUTPUT_MODE" && effective.taskOutputMode !== null) return effective.taskOutputMode;
  if (name === "HARNESS_OVERLAY") {
    return effective.harness === "auto" ? "auto" : `harnesses/${effective.harness}.md`;
  }
  const saved = savedParamValue(item, name, paramValues);
  if (saved !== undefined) return saved;
  const scope = name === "SCOPE" ? effective.scope.trim() : "";
  return scope || (item.params.find((p) => p.name === name)?.default ?? "");
}

export function renderParameterizedBody(item: PromptItem, param: (name: string) => string): string {
  const raw = item.promptMd ?? item.verbatimMd ?? "";
  if (!raw) return "";

  const brief = param("TASK_BRIEF").trim();
  const fillWith = (value: (name: string) => string) =>
    item.kind === "workflow" ? raw.trim() : fillParameters(raw, item, value);
  const body = fillWith(param);
  const isPlaced = body !== fillWith((name) => (name === "TASK_BRIEF" ? "" : param(name)));
  return brief && !isPlaced ? `${body}\n\n## Task brief\n\n${brief}` : body;
}

function fillParameters(raw: string, item: PromptItem, param: (name: string) => string): string {
  const valueMap = new Map(item.params.map(({ name }) => [name, param(name)]));

  const fill = (text: string) =>
    text.replace(/\{\{([A-Z0-9_]+)\}\}/g, (placeholder, key) => valueMap.get(key) ?? placeholder);
  let inParams = false;
  return raw
    .split("\n")
    .map((ln) => {
      if (ln.startsWith("## ")) {
        inParams = ln.startsWith("## Parameters");
        return fill(ln);
      }
      if (inParams) {
        const matched = /^(\s*-\s*`([A-Z0-9_]+)`:\s*)`[^`]*`(.*)$/.exec(ln);
        if (matched?.[1] && matched[2] && valueMap.has(matched[2])) {
          return `${fill(matched[1])}\`${valueMap.get(matched[2]) ?? ""}\`${fill(matched[3] ?? "")}`;
        }
      }
      return fill(ln);
    })
    .join("\n")
    .trim();
}

const DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE =
  "Apply these operating rules to the active work in this session and all subsequent turns. On an existing session, preserve verified progress and settled decisions and continue without restarting; on a fresh session with no active task yet, acknowledge readiness briefly and await the next instruction without inventing work.";

const GENERAL_EMPTY_TASK_DIRECTIVES: Record<string, string> = {
  "apply-to-session": DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE,
  "audit-repo":
    "Run a read-only, impact-ranked audit of the current repository covering friction, hotspots, overengineering, duplication, weak or tautological tests, embedded scripts or mixed formats, brittle cross-boundary paths, style/template drift, unjustified suppressions, performance/token/hook bottlenecks, dead code, missing determinism, and rule gaps. Make no edits until findings are approved.",
};

export function resolveGeneralTaskSection(param: (name: string) => string): string {
  const brief = param("TASK_BRIEF").trim();
  if (brief) return brief;
  const mode = param("EMPTY_TASK_MODE").trim();
  if (mode === "omit") return "";
  return GENERAL_EMPTY_TASK_DIRECTIVES[mode] ?? DEFAULT_GENERAL_EMPTY_TASK_DIRECTIVE;
}

export function stripStandalonePlaceholderFooter(standalone: string): string {
  const withoutFooter = standalone.replace(/\n+(?:---\n+)?## Overrides[\s\S]*$/, "");
  if (withoutFooter !== standalone) return withoutFooter.trim();
  const taskIdx = standalone.lastIndexOf("\n## Task");
  return taskIdx > 0 ? standalone.slice(0, taskIdx).trim() : standalone.trim();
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
  const scope = effective.scope.trim();
  if (scope) {
    baseDoc = baseDoc.replace(/-\s*`SCOPE`:.*$/m, () => `- \`SCOPE\`: \`${scope}\``);
  }
  return baseDoc;
}
