import type { Manifest, RuleDoc } from "./types.ts";
import {
  CANONICAL_VOCAB_SCOPES,
  LEGACY_VOCAB_SLUG_ALIASES,
  resolveVocabSlugs,
} from "./vocabulary.ts";

export type AppRoute =
  | { readonly kind: "prompts-catalog" }
  | { readonly kind: "prompt"; readonly slug: string; readonly sel: readonly string[] }
  | { readonly kind: "rule"; readonly rulePath: string; readonly section: string | null }
  | {
      readonly kind: "vocab-flows";
      readonly flowId: string | null;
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
      readonly sel: readonly string[];
    }
  | {
      readonly kind: "vocab-presets";
      readonly presetId: string | null;
      readonly domain: string;
      readonly sel: readonly string[];
    }
  | { readonly kind: "guide"; readonly slug: string; readonly section: string | null };

export interface ParsedRouteResult {
  readonly route: AppRoute;
  readonly notice: string | null;
  readonly canonicalized: boolean;
}

type PartialRoute = { readonly route: AppRoute; readonly notice: string | null };
interface VocabCtx {
  readonly params: URLSearchParams;
  readonly manifest: Manifest;
  readonly sel: readonly string[];
}

const GENERAL_SLUG = "__general__";
const GENERAL_ALIAS = "general";

const ok = (route: AppRoute): PartialRoute => ({ route, notice: null });
const miss = (route: AppRoute, notice: string): PartialRoute => ({ route, notice });
const isLocalSlug = (slug: string): boolean => slug.startsWith("local-");
const canonicalPromptSlug = (slug: string): string =>
  slug === GENERAL_ALIAS ? GENERAL_SLUG : slug;

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

function filterShareableSel(sel: readonly string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const raw of sel) {
    const slug = raw.trim();
    if (!slug || isLocalSlug(slug) || seen.has(slug)) continue;
    seen.add(slug);
    out.push(slug);
  }
  return out;
}

function pushParam(parts: string[], key: string, raw: string | null | undefined): void {
  const value = raw?.trim() ?? "";
  if (value) parts.push(`${key}=${encodeURIComponent(value)}`);
}

function formatRouteQuery(params: {
  readonly q?: string;
  readonly scope?: string;
  readonly domain?: string;
  readonly preset?: string | null;
  readonly section?: string | null;
  readonly sel?: readonly string[];
}): string {
  const parts: string[] = [];
  pushParam(parts, "q", params.q);
  const scope = params.scope?.trim() ?? "";
  if (scope !== "all") pushParam(parts, "scope", scope);
  const domain = params.domain?.trim() ?? "";
  if (domain !== "all" && domain !== "local") pushParam(parts, "domain", domain);
  const preset = params.preset?.trim() ?? "";
  if (!preset.startsWith("custom-")) pushParam(parts, "preset", preset);
  pushParam(parts, "section", params.section);
  const sel = params.sel ? filterShareableSel(params.sel) : [];
  if (sel.length > 0) parts.push(`sel=${sel.map(encodeURIComponent).join(",")}`);
  return parts.length > 0 ? `?${parts.join("&")}` : "";
}

export function ruleDocToRoutePath(docOrPath: Pick<RuleDoc, "path"> | string): string {
  const raw = typeof docOrPath === "string" ? docOrPath : docOrPath.path;
  return raw.replace(/^\/+/, "").replace(/^prompts\//, "");
}

export function findRuleDocByRoutePath(
  rulesDocs: readonly RuleDoc[],
  routePath: string,
): RuleDoc | null {
  const cleaned = routePath.replace(/^\/+|\/+$/g, "");
  if (!cleaned) return null;
  const stripped = cleaned.replace(/^prompts\//, "");
  return (
    rulesDocs.find(
      (doc) => doc.path === cleaned || doc.id === cleaned || ruleDocToRoutePath(doc) === stripped,
    ) ?? null
  );
}

function parseSelParam(params: URLSearchParams, manifest: Manifest): string[] {
  const rawSel = params.get("sel");
  if (!rawSel) return [];
  const tokens = rawSel
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  return resolveVocabSlugs(manifest.vocabularies, tokens);
}

function resolveCanonicalScope(raw: string | null): string {
  const value = raw?.trim().toLowerCase() ?? "";
  if (!value || value === "all") return "all";
  return CANONICAL_VOCAB_SCOPES.find((s) => s.toLowerCase() === value) ?? "all";
}

function resolveCanonicalDomain(raw: string | null, manifest: Manifest): string {
  const value = raw?.trim() ?? "";
  if (!value || value === "all") return "all";
  return manifest.vocabDomains.some((d) => d.slug === value) ? value : "all";
}

function parsePromptRoute(
  rest: readonly string[],
  params: URLSearchParams,
  manifest: Manifest,
  extraSlugs?: ReadonlySet<string> | readonly string[],
): PartialRoute {
  if (rest.length === 0) return ok({ kind: "prompts-catalog" });
  const rawSlug = rest[0] ?? "";
  const slug = canonicalPromptSlug(rawSlug);
  const valid = new Set([
    GENERAL_SLUG,
    ...manifest.prompts.map((p) => p.slug),
    ...(extraSlugs ?? []),
  ]);
  if (rest.length > 1 || !valid.has(slug)) {
    const label = rest.length > 1 ? `Prompt path "${rest.join("/")}"` : `Prompt "${rawSlug}"`;
    return miss({ kind: "prompts-catalog" }, `${label} was not found. Showing all prompts.`);
  }
  return ok({ kind: "prompt", slug, sel: parseSelParam(params, manifest) });
}

function parseRuleRoute(
  rest: readonly string[],
  params: URLSearchParams,
  manifest: Manifest,
): PartialRoute {
  const first = manifest.rulesDocs[0];
  const fallbackPath = first ? ruleDocToRoutePath(first) : "ROOT.md";
  const section = params.get("section")?.trim() || null;
  if (rest.length === 0) return ok({ kind: "rule", rulePath: fallbackPath, section });
  const candidate = rest.join("/");
  const found = findRuleDocByRoutePath(manifest.rulesDocs, candidate);
  if (!found) {
    const msg = `Rule "${candidate}" was not found. Showing ${first?.title ?? "Rules"}.`;
    return miss({ kind: "rule", rulePath: fallbackPath, section: null }, msg);
  }
  return ok({ kind: "rule", rulePath: ruleDocToRoutePath(found), section });
}

function parseGuideRoute(
  rest: readonly string[],
  params: URLSearchParams,
  manifest: Manifest,
): PartialRoute {
  const first = manifest.guides[0];
  const fallbackSlug = first?.slug ?? "";
  const section = params.get("section")?.trim() || null;
  if (rest.length === 0) return ok({ kind: "guide", slug: fallbackSlug, section });
  const raw = rest[0] ?? "";
  const found =
    rest.length === 1 ? manifest.guides.find((g) => g.slug === raw || g.id === raw) : undefined;
  if (!found) {
    const msg = `Guide "${rest.join("/")}" was not found. Showing ${first?.title ?? "guides"}.`;
    return miss({ kind: "guide", slug: fallbackSlug, section: null }, msg);
  }
  return ok({ kind: "guide", slug: found.slug, section });
}

function parseVocabListsRoute(tail: readonly string[], ctx: VocabCtx): PartialRoute {
  const { params, manifest, sel } = ctx;
  if (tail.length > 0) {
    const msg = `Vocabulary list path "${tail.join("/")}" was not found. Showing all lists.`;
    return miss({ kind: "vocab-lists", q: "", scope: "all", domain: "all", sel }, msg);
  }
  return ok({
    kind: "vocab-lists",
    q: params.get("q")?.trim() ?? "",
    scope: resolveCanonicalScope(params.get("scope")),
    domain: resolveCanonicalDomain(params.get("domain"), manifest),
    sel,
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

  if (rest.length === 1) {
    if (knownDomain) return ok({ kind: "vocab-domains", domainSlug: rawDomain, sel });
    const direct = findVocabDocBySlug(manifest, rawDomain);
    if (direct)
      return ok({
        kind: "vocab-slice",
        domainSlug: direct.domainSlug,
        sliceSlug: direct.slug,
        sel,
      });
    return miss(
      { kind: "vocab-domains", domainSlug: null, sel },
      `Vocabulary "${rawDomain}" was not found. Showing all domains.`,
    );
  }

  const doc = rest.length === 2 ? findVocabDocBySlug(manifest, rest[1] ?? "") : null;
  if (doc) return ok({ kind: "vocab-slice", domainSlug: doc.domainSlug, sliceSlug: doc.slug, sel });
  if (knownDomain) {
    const msg = `Vocabulary "${rest.slice(1).join("/")}" was not found in ${rawDomain}. Showing domain.`;
    return miss({ kind: "vocab-domains", domainSlug: rawDomain, sel }, msg);
  }
  return miss(
    { kind: "vocab-domains", domainSlug: null, sel },
    `Vocabulary "${rest.join("/")}" was not found. Showing all domains.`,
  );
}

function parseVocabFlowsRoute(tail: readonly string[], ctx: VocabCtx): PartialRoute {
  const { manifest, sel } = ctx;
  if (tail.length === 0) return ok({ kind: "vocab-flows", flowId: null, sel });
  const flowId = tail[0] ?? "";
  if (tail.length === 1 && manifest.vocabFlows.some((f) => f.id === flowId)) {
    return ok({ kind: "vocab-flows", flowId, sel });
  }
  const msg = `Flow "${tail.join("/")}" was not found. Showing guided flows.`;
  return miss({ kind: "vocab-flows", flowId: null, sel }, msg);
}

function parseVocabDomainsRoute(tail: readonly string[], ctx: VocabCtx): PartialRoute {
  const { manifest, sel } = ctx;
  if (tail.length === 0) return ok({ kind: "vocab-domains", domainSlug: null, sel });
  const domainSlug = tail[0] ?? "";
  if (tail.length === 1 && manifest.vocabDomains.some((d) => d.slug === domainSlug)) {
    return ok({ kind: "vocab-domains", domainSlug, sel });
  }
  const msg = `Domain "${tail.join("/")}" was not found. Showing all domains.`;
  return miss({ kind: "vocab-domains", domainSlug: null, sel }, msg);
}

function parseVocabRoute(
  rest: readonly string[],
  params: URLSearchParams,
  manifest: Manifest,
): PartialRoute {
  const sel = parseSelParam(params, manifest);
  const ctx: VocabCtx = { params, manifest, sel };
  const sub = rest[0];
  if (!sub) return ok({ kind: "vocab-flows", flowId: null, sel });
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
    case "vocab-flows":
      return `#/vocabulary/flows${optSegment(route.flowId)}${formatRouteQuery({ sel: route.sel })}`;
    case "vocab-domains":
      return `#/vocabulary/domains${optSegment(route.domainSlug)}${formatRouteQuery({ sel: route.sel })}`;
    case "vocab-slice": {
      if (!route.sliceSlug || isLocalSlug(route.sliceSlug) || route.domainSlug === "local") {
        return `#/vocabulary/domains${formatRouteQuery({ sel: route.sel })}`;
      }
      const dom = encodeURIComponent(route.domainSlug);
      const slice = encodeURIComponent(route.sliceSlug);
      return `#/vocabulary/${dom}/${slice}${formatRouteQuery({ sel: route.sel })}`;
    }
    case "vocab-lists":
      return `#/vocabulary/lists${formatRouteQuery({ q: route.q, scope: route.scope, domain: route.domain, sel: route.sel })}`;
    case "vocab-presets":
      return `#/vocabulary/presets${formatRouteQuery({ domain: route.domain, preset: route.presetId, sel: route.sel })}`;
    case "guide":
      return `#/guides${optSegment(route.slug)}${formatRouteQuery({ section: route.section })}`;
  }
}

export function parseHashRoute(
  rawHash: string,
  manifest: Manifest,
  extraPromptSlugs?: ReadonlySet<string> | readonly string[],
): ParsedRouteResult | null {
  const trimmed = rawHash.trim();
  if (trimmed === "" || trimmed === "#" || trimmed === "#/") {
    return { route: { kind: "prompts-catalog" }, notice: null, canonicalized: false };
  }
  if (!trimmed.startsWith("#/")) return null;

  const body = trimmed.slice(2);
  const queryIndex = body.indexOf("?");
  const rawPath = queryIndex >= 0 ? body.slice(0, queryIndex) : body;
  const params = new URLSearchParams(queryIndex >= 0 ? body.slice(queryIndex + 1) : "");
  const segments = rawPath.split("/").filter(Boolean).map(safeDecode);
  const root = segments[0];
  const rest = segments.slice(1);

  let parsed: PartialRoute;
  if (!root) parsed = ok({ kind: "prompts-catalog" });
  else if (root === "prompts") parsed = parsePromptRoute(rest, params, manifest, extraPromptSlugs);
  else if (root === "rules") parsed = parseRuleRoute(rest, params, manifest);
  else if (root === "vocabulary") parsed = parseVocabRoute(rest, params, manifest);
  else if (root === "guides") parsed = parseGuideRoute(rest, params, manifest);
  else {
    parsed = miss(
      { kind: "prompts-catalog" },
      `Route "#/${segments.join("/")}" was not found. Showing all prompts.`,
    );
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
  const name = rawName.trim();
  if (!owner) return "/";
  return name ? `https://${owner}.github.io/${name}/` : `https://${owner}.github.io/`;
}

export function buildShareUrl(baseHref: string, route: AppRoute): string {
  return `${baseHref.split(/[?#]/, 1)[0] ?? ""}${serializeRoute(route)}`;
}

function routeHistoryKey(route: AppRoute): string {
  switch (route.kind) {
    case "prompts-catalog":
    case "vocab-lists":
      return route.kind;
    case "prompt":
      return `prompt\0${canonicalPromptSlug(route.slug)}`;
    case "rule":
      return `rule\0${ruleDocToRoutePath(route.rulePath)}\0${route.section ?? ""}`;
    case "guide":
      return `guide\0${route.slug}\0${route.section ?? ""}`;
    case "vocab-flows":
      return `vocab-flows\0${route.flowId ?? ""}`;
    case "vocab-domains":
      return `vocab-domains\0${route.domainSlug ?? ""}`;
    case "vocab-slice":
      return `vocab-slice\0${route.domainSlug}\0${route.sliceSlug}`;
    case "vocab-presets":
      return `vocab-presets\0${route.presetId ?? ""}`;
  }
}

export function shouldReplaceHistory(prev: AppRoute | null, next: AppRoute): boolean {
  return prev === null || routeHistoryKey(prev) === routeHistoryKey(next);
}
