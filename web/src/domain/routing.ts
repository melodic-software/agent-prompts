import { parseCardsHashRoute, serializeCardsHashRoute } from "./cards.ts";
import { GENERAL_SLUG } from "./sources.ts";
import type { Manifest, RuleDoc } from "./types.ts";
import {
  CANONICAL_VOCAB_SCOPES,
  LEGACY_VOCAB_SLUG_ALIASES,
  resolveVocabSlugs,
} from "./vocabulary.ts";

export type AppRoute =
  | { readonly kind: "prompts-catalog" }
  | { readonly kind: "cards"; readonly stage: string; readonly sel: readonly string[] }
  | { readonly kind: "prompt"; readonly slug: string; readonly sel: readonly string[] }
  | { readonly kind: "rule"; readonly rulePath: string; readonly section: string | null }
  | {
      readonly kind: "vocab-flows";
      readonly flowId: string | null;
      readonly stage?: number | null | undefined;
      readonly sel: readonly string[];
    }
  | {
      readonly kind: "vocab-domains";
      readonly domainSlug: string | null;
      readonly sel: readonly string[];
    }
  | {
      readonly kind: "vocab-slice";
      readonly domainSlug: string;
      readonly sliceSlug: string;
      readonly sel: readonly string[];
    }
  | {
      readonly kind: "vocab-lists";
      readonly q: string;
      readonly scope: string;
      readonly domain: string;
      readonly family?: string | undefined;
      readonly universal?: boolean | undefined;
      readonly sel: readonly string[];
    }
  | {
      readonly kind: "vocab-presets";
      readonly presetId: string | null;
      readonly domain: string;
      readonly sel: readonly string[];
    }
  | { readonly kind: "guide"; readonly slug: string; readonly section: string | null };

export type VocabRoute = Extract<AppRoute, { readonly kind: `vocab-${string}` }>;
export type CardsRoute = Extract<AppRoute, { readonly kind: "cards" }>;

export interface ParsedRouteResult {
  readonly route: AppRoute;
  readonly notice: string | null;
  readonly canonicalized: boolean;
}

type PartialRoute = { readonly route: AppRoute; readonly notice: string | null };
interface ParseCtx {
  readonly params: URLSearchParams;
  readonly manifest: Manifest;
}
interface VocabCtx extends ParseCtx {
  readonly sel: readonly string[];
}

const GENERAL_ALIAS = "general";

const ok = (route: AppRoute): PartialRoute => ({ route, notice: null });
const miss = (route: AppRoute, notice: string): PartialRoute => ({ route, notice });
export const isLocalSlug = (slug: string): boolean => /^local-(.+-\d+|vocab)$/.test(slug);
const canonicalPromptSlug = (slug: string): string =>
  slug === GENERAL_ALIAS ? GENERAL_SLUG : slug;

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

const filterShareableSel = (sel: readonly string[]): string[] =>
  Array.from(new Set(sel.map((s) => s.trim()).filter((s) => Boolean(s) && !isLocalSlug(s))));

function pushParam(
  parts: string[],
  key: string,
  raw: string | null | undefined,
  excluded: readonly string[] = [],
): void {
  const value = raw?.trim() ?? "";
  if (value && !excluded.includes(value)) parts.push(`${key}=${encodeURIComponent(value)}`);
}

export const normalizeFlowStage = (stage: number | null | undefined): number | null =>
  typeof stage === "number" && Number.isInteger(stage) && stage >= 0 && stage <= 5 ? stage : null;

function formatRouteQuery(params: {
  readonly q?: string;
  readonly scope?: string;
  readonly domain?: string;
  readonly family?: string | undefined;
  readonly universal?: boolean | undefined;
  readonly stage?: number | null | undefined;
  readonly preset?: string | null;
  readonly section?: string | null;
  readonly sel?: readonly string[];
}): string {
  const parts: string[] = [];
  pushParam(parts, "q", params.q);
  pushParam(parts, "scope", params.scope, ["all"]);
  pushParam(parts, "domain", params.domain, ["all", "local"]);
  pushParam(parts, "family", params.family, ["all", "local"]);
  if (params.universal) parts.push("universal=1");
  const normalizedStage = normalizeFlowStage(params.stage);
  if (normalizedStage !== null) parts.push(`stage=${normalizedStage}`);
  const preset = params.preset?.trim() ?? "";
  if (!preset.startsWith("custom-")) pushParam(parts, "preset", preset);
  pushParam(parts, "section", params.section);
  const sel = params.sel ? filterShareableSel(params.sel) : [];
  if (sel.length > 0) parts.push(`sel=${sel.map(encodeURIComponent).join(",")}`);
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

export function ruleDocToRoutePath(docOrPath: Pick<RuleDoc, "path"> | string): string {
  return (typeof docOrPath === "string" ? docOrPath : docOrPath.path)
    .replace(/^\/+/, "")
    .replace(/^prompts\//, "");
}

export function findRuleDocByRoutePath(
  rulesDocs: readonly RuleDoc[],
  routePath: string,
): RuleDoc | null {
  const cleaned = routePath.replace(/^\/+|\/+$/g, "");
  if (!cleaned) return null;
  const stripped = ruleDocToRoutePath(cleaned);
  return rulesDocs.find((d) => d.id === cleaned || ruleDocToRoutePath(d) === stripped) ?? null;
}

export function findGuideBySlug(
  guides: Manifest["guides"],
  slugOrId: string,
): Manifest["guides"][number] | null {
  return guides.find((g) => g.slug === slugOrId || g.id === slugOrId) ?? null;
}

function parseSelParam(params: URLSearchParams, manifest: Manifest): string[] {
  const rawSel = params.get("sel");
  if (!rawSel) return [];
  const tokens = rawSel.split(",").map((s) => s.trim());
  return resolveVocabSlugs(manifest.vocabularies, tokens.filter(Boolean));
}

function resolveCanonicalScope(raw: string | null): string {
  const value = raw?.trim().toLowerCase() ?? "";
  if (!value || value === "all") return "all";
  return CANONICAL_VOCAB_SCOPES.find((s) => s.toLowerCase() === value) ?? "all";
}

function resolveCanonicalDomain(raw: string | null, manifest: Manifest): string {
  const v = raw?.trim() ?? "";
  return v && v !== "all" && manifest.vocabDomains.some((d) => d.slug === v) ? v : "all";
}

function resolveCanonicalFamily(raw: string | null, manifest: Manifest): string {
  const v = raw?.trim().toLowerCase() ?? "";
  return v && v !== "all" && manifest.vocabDomains.some((d) => d.familySlug === v) ? v : "";
}

const parseBoolFlag = (raw: string | null): boolean =>
  ["1", "true"].includes(raw?.trim().toLowerCase() ?? "");

function parseStageParam(raw: string | null): number | null {
  const v = raw?.trim() ?? "";
  return /^\d+$/.test(v) ? normalizeFlowStage(Number(v)) : null;
}

function parsePromptRoute(
  rest: readonly string[],
  ctx: ParseCtx,
  extraSlugs?: ReadonlySet<string> | readonly string[],
): PartialRoute {
  if (rest.length === 0) return ok({ kind: "prompts-catalog" });
  const rawSlug = rest[0] ?? "";
  const slug = canonicalPromptSlug(rawSlug);
  const valid = new Set([
    GENERAL_SLUG,
    ...ctx.manifest.prompts.map((p) => p.slug),
    ...(extraSlugs ?? []),
  ]);
  if (rest.length > 1 || !valid.has(slug)) {
    const label = rest.length > 1 ? `Prompt path "${rest.join("/")}"` : `Prompt "${rawSlug}"`;
    return miss({ kind: "prompts-catalog" }, `${label} was not found. Showing all prompts.`);
  }
  return ok({ kind: "prompt", slug, sel: parseSelParam(ctx.params, ctx.manifest) });
}

function parseRuleRoute(rest: readonly string[], { params, manifest }: ParseCtx): PartialRoute {
  const first = manifest.rulesDocs[0];
  const fallback = first ? ruleDocToRoutePath(first) : "ROOT.md";
  const section = params.get("section")?.trim() || null;
  if (rest.length === 0) return ok({ kind: "rule", rulePath: fallback, section });
  const candidate = rest.join("/");
  const found = findRuleDocByRoutePath(manifest.rulesDocs, candidate);
  if (!found) {
    const msg = `Rule "${candidate}" was not found. Showing ${first?.title ?? "Rules"}.`;
    return miss({ kind: "rule", rulePath: fallback, section: null }, msg);
  }
  return ok({ kind: "rule", rulePath: ruleDocToRoutePath(found), section });
}

function parseGuideRoute(rest: readonly string[], { params, manifest }: ParseCtx): PartialRoute {
  const first = manifest.guides[0];
  const fallback = first?.slug ?? "";
  const section = params.get("section")?.trim() || null;
  if (rest.length === 0) return ok({ kind: "guide", slug: fallback, section });
  const found = rest.length === 1 ? findGuideBySlug(manifest.guides, rest[0] ?? "") : null;
  if (!found) {
    const msg = `Guide "${rest.join("/")}" was not found. Showing ${first?.title ?? "guides"}.`;
    return miss({ kind: "guide", slug: fallback, section: null }, msg);
  }
  return ok({ kind: "guide", slug: found.slug, section });
}

function parseVocabListsRoute(tail: readonly string[], ctx: VocabCtx): PartialRoute {
  const { params, manifest, sel } = ctx;
  const defaults = {
    kind: "vocab-lists" as const,
    q: "",
    scope: "all",
    domain: "all",
    family: "",
    universal: false,
    sel,
  };
  if (tail.length > 0) {
    return miss(
      defaults,
      `Vocabulary list path "${tail.join("/")}" was not found. Showing all lists.`,
    );
  }
  return ok({
    ...defaults,
    q: params.get("q")?.trim() ?? "",
    scope: resolveCanonicalScope(params.get("scope")),
    domain: resolveCanonicalDomain(params.get("domain"), manifest),
    family: resolveCanonicalFamily(params.get("family"), manifest),
    universal: parseBoolFlag(params.get("universal")),
  });
}

function parseVocabPresetsRoute(tail: readonly string[], ctx: VocabCtx): PartialRoute {
  const { params, manifest, sel } = ctx;
  if (tail.length > 0) {
    const msg = `Preset path "${tail.join("/")}" was not found. Showing all presets.`;
    return miss({ kind: "vocab-presets", presetId: null, domain: "all", sel }, msg);
  }
  const domain = resolveCanonicalDomain(params.get("domain"), manifest);
  const preset = params.get("preset")?.trim() ?? "";
  if (!preset) return ok({ kind: "vocab-presets", presetId: null, domain, sel });
  if (!manifest.vocabPresets.some((p) => p.id === preset)) {
    const msg = `Preset "${preset}" was not found. Showing all presets.`;
    return miss({ kind: "vocab-presets", presetId: null, domain, sel }, msg);
  }
  return ok({ kind: "vocab-presets", presetId: preset, domain, sel });
}

function findVocabDocBySlug(manifest: Manifest, rawSlug: string) {
  const mapped = LEGACY_VOCAB_SLUG_ALIASES[rawSlug] ?? rawSlug;
  return manifest.vocabularies.find((doc) => doc.slug === mapped || doc.id === mapped) ?? null;
}

function parseVocabSliceRoute(rest: readonly string[], ctx: VocabCtx): PartialRoute {
  const { manifest, sel } = ctx;
  const rawDomain = rest[0] ?? "";
  const knownDomain = manifest.vocabDomains.some((d) => d.slug === rawDomain);
  if (rest.length === 1 && knownDomain) {
    return ok({ kind: "vocab-domains", domainSlug: rawDomain, sel });
  }
  const doc = rest.length <= 2 ? findVocabDocBySlug(manifest, rest.at(-1) ?? "") : null;
  if (doc) return ok({ kind: "vocab-slice", domainSlug: doc.domainSlug, sliceSlug: doc.slug, sel });
  if (knownDomain) {
    const msg = `Vocabulary "${rest.slice(1).join("/")}" was not found in ${rawDomain}. Showing domain.`;
    return miss({ kind: "vocab-domains", domainSlug: rawDomain, sel }, msg);
  }
  const msg = `Vocabulary "${rest.join("/")}" was not found. Showing all domains.`;
  return miss({ kind: "vocab-domains", domainSlug: null, sel }, msg);
}

function parseVocabFlowsRoute(tail: readonly string[], ctx: VocabCtx): PartialRoute {
  const { params, manifest, sel } = ctx;
  const base: AppRoute = { kind: "vocab-flows", flowId: null, stage: null, sel };
  if (tail.length === 0) return ok(base);
  const flowId = tail[0] ?? "";
  if (tail.length === 1 && manifest.vocabFlows.some((f) => f.id === flowId)) {
    return ok({ kind: "vocab-flows", flowId, stage: parseStageParam(params.get("stage")), sel });
  }
  return miss(base, `Flow "${tail.join("/")}" was not found. Showing guided flows.`);
}

function parseVocabDomainsRoute(tail: readonly string[], ctx: VocabCtx): PartialRoute {
  const { manifest, sel } = ctx;
  const base: AppRoute = { kind: "vocab-domains", domainSlug: null, sel };
  if (tail.length === 0) return ok(base);
  const domainSlug = tail[0] ?? "";
  if (tail.length === 1 && manifest.vocabDomains.some((d) => d.slug === domainSlug)) {
    return ok({ kind: "vocab-domains", domainSlug, sel });
  }
  return miss(base, `Domain "${tail.join("/")}" was not found. Showing all domains.`);
}

function parseVocabRoute(rest: readonly string[], baseCtx: ParseCtx): PartialRoute {
  const sel = parseSelParam(baseCtx.params, baseCtx.manifest);
  const ctx: VocabCtx = { ...baseCtx, sel };
  const sub = rest[0];
  if (!sub) return ok({ kind: "vocab-flows", flowId: null, stage: null, sel });
  const tail = rest.slice(1);
  if (sub === "flows") return parseVocabFlowsRoute(tail, ctx);
  if (sub === "domains") return parseVocabDomainsRoute(tail, ctx);
  if (sub === "lists") return parseVocabListsRoute(tail, ctx);
  if (sub === "presets") return parseVocabPresetsRoute(tail, ctx);
  return parseVocabSliceRoute(rest, ctx);
}

const optSegment = (value: string | null | undefined): string =>
  value ? `/${encodeURIComponent(value)}` : "";

export function serializeRoute(route: AppRoute): string {
  switch (route.kind) {
    case "prompts-catalog":
      return "#/prompts";
    case "cards":
      return serializeCardsHashRoute(route.stage, filterShareableSel(route.sel));
    case "prompt": {
      if (!route.slug || isLocalSlug(route.slug)) return "#/prompts";
      const slug = route.slug === GENERAL_SLUG ? GENERAL_ALIAS : route.slug;
      return `#/prompts/${encodeURIComponent(slug)}${formatRouteQuery({ sel: route.sel })}`;
    }
    case "rule": {
      const encoded = ruleDocToRoutePath(route.rulePath)
        .split("/")
        .filter(Boolean)
        .map(encodeURIComponent)
        .join("/");
      return `${encoded ? `#/rules/${encoded}` : "#/rules"}${formatRouteQuery({ section: route.section })}`;
    }
    case "vocab-flows": {
      const stage = route.flowId === null ? null : normalizeFlowStage(route.stage);
      return `#/vocabulary/flows${optSegment(route.flowId)}${formatRouteQuery({ stage, sel: route.sel })}`;
    }
    case "vocab-domains":
      return `#/vocabulary/domains${optSegment(route.domainSlug)}${formatRouteQuery({ sel: route.sel })}`;
    case "vocab-slice": {
      if (!route.sliceSlug || isLocalSlug(route.sliceSlug) || route.domainSlug === "local") {
        return `#/vocabulary/domains${formatRouteQuery({ sel: route.sel })}`;
      }
      return `#/vocabulary/${encodeURIComponent(route.domainSlug)}/${encodeURIComponent(route.sliceSlug)}${formatRouteQuery({ sel: route.sel })}`;
    }
    case "vocab-lists":
      return `#/vocabulary/lists${formatRouteQuery(route)}`;
    case "vocab-presets":
      return `#/vocabulary/presets${formatRouteQuery({ domain: route.domain, preset: route.presetId, sel: route.sel })}`;
    case "guide":
      return `#/guides${optSegment(route.slug)}${formatRouteQuery({ section: route.section })}`;
  }
}

export const isDefaultEmptyHash = (rawHash: string): boolean =>
  ["", "#", "#/"].includes(rawHash.trim());

export function parseHashRoute(
  rawHash: string,
  manifest: Manifest,
  extraPromptSlugs?: ReadonlySet<string> | readonly string[],
): ParsedRouteResult | null {
  if (isDefaultEmptyHash(rawHash)) {
    return { route: { kind: "prompts-catalog" }, notice: null, canonicalized: false };
  }
  const trimmed = rawHash.trim();
  if (!trimmed.startsWith("#/")) return null;

  const body = trimmed.slice(2);
  const qIdx = body.indexOf("?");
  const rawPath = qIdx >= 0 ? body.slice(0, qIdx) : body;
  const params = new URLSearchParams(qIdx >= 0 ? body.slice(qIdx + 1) : "");
  const segments = rawPath.split("/").filter(Boolean).map(safeDecode);
  const [root, ...rest] = segments;

  const ctx: ParseCtx = { params, manifest };
  let parsed: PartialRoute;
  if (!root) parsed = ok({ kind: "prompts-catalog" });
  else if (root === "prompts") parsed = parsePromptRoute(rest, ctx, extraPromptSlugs);
  else if (root === "cards") {
    const { stage, sel, notice } = parseCardsHashRoute(rest, params, manifest.cards);
    parsed = { route: { kind: "cards", stage, sel }, notice };
  } else if (root === "rules") parsed = parseRuleRoute(rest, ctx);
  else if (root === "vocabulary") parsed = parseVocabRoute(rest, ctx);
  else if (root === "guides") parsed = parseGuideRoute(rest, ctx);
  else {
    const msg = `Route "#/${segments.join("/")}" was not found. Showing all prompts.`;
    parsed = miss({ kind: "prompts-catalog" }, msg);
  }

  return {
    route: parsed.route,
    notice: parsed.notice,
    canonicalized: serializeRoute(parsed.route) !== trimmed || parsed.notice !== null,
  };
}

export function defaultPagesBaseUrl(repo: string): string {
  const [rawOwner = "", rawName = ""] = repo.trim().split("/");
  const owner = rawOwner.trim().toLowerCase();
  if (!owner) return "/";
  const name = rawName.trim();
  return name ? `https://${owner}.github.io/${name}/` : `https://${owner}.github.io/`;
}

export const buildShareUrl = (baseHref: string, route: AppRoute): string =>
  `${baseHref.split(/[?#]/, 1)[0] ?? ""}${serializeRoute(route)}`;

function routeHistoryKey(route: AppRoute): string {
  switch (route.kind) {
    case "prompts-catalog":
    case "vocab-lists":
      return route.kind;
    case "cards":
      return `cards\0${route.stage}`;
    case "prompt":
      return `prompt\0${canonicalPromptSlug(route.slug)}`;
    case "rule":
      return `rule\0${ruleDocToRoutePath(route.rulePath)}\0${route.section ?? ""}`;
    case "guide":
      return `guide\0${route.slug}\0${route.section ?? ""}`;
    case "vocab-flows":
      return `vocab-flows\0${route.flowId ?? ""}\0${route.stage ?? ""}`;
    case "vocab-domains":
      return `vocab-domains\0${route.domainSlug ?? ""}`;
    case "vocab-slice":
      return `vocab-slice\0${route.domainSlug}\0${route.sliceSlug}`;
    case "vocab-presets":
      return `vocab-presets\0${route.presetId ?? ""}`;
  }
}

export const shouldReplaceHistory = (prev: AppRoute | null, next: AppRoute): boolean =>
  prev === null || routeHistoryKey(prev) === routeHistoryKey(next);
