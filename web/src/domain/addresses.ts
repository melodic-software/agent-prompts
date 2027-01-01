import { GENERAL_SLUG } from "./sources.ts";
import type { Manifest } from "./types.ts";
import { CANONICAL_VOCAB_SCOPES } from "./vocabGraph.ts";

export type AppRoute =
  | { readonly kind: "prompt"; readonly slug: string }
  | { readonly kind: "cards"; readonly card?: string | null; readonly stage?: string | null }
  | { readonly kind: "own-rules" }
  | { readonly kind: "rule"; readonly rulePath: string; readonly section?: string | null }
  | { readonly kind: "guide"; readonly slug: string; readonly section?: string | null }
  | { readonly kind: "vocab-lists"; readonly filter?: ListFilter | null; readonly view?: string }
  | { readonly kind: "vocab-domain"; readonly domainSlug: string }
  | {
      readonly kind: "vocab-list";
      readonly domainSlug: string;
      readonly slug: string;
      readonly section?: string | null;
    }
  | { readonly kind: "vocab-presets"; readonly view?: string }
  | { readonly kind: "vocab-preset"; readonly presetId: string }
  | { readonly kind: "vocab-flows" }
  | { readonly kind: "vocab-flow"; readonly flowId: string; readonly stage?: number | null };

export interface ListFilter {
  readonly scope?: string;
  readonly domain?: string;
  readonly family?: string;
  readonly universal?: boolean;
}

export type Tab = "prompts" | "cards" | "vocabulary" | "reading";

export const TAB_STARTS: Readonly<Record<Tab, AppRoute>> = {
  prompts: { kind: "prompt", slug: GENERAL_SLUG },
  cards: { kind: "cards" },
  vocabulary: { kind: "vocab-lists" },
  reading: { kind: "own-rules" },
};

export function tabOf({ kind }: AppRoute): Tab {
  switch (kind) {
    case "prompt":
      return "prompts";
    case "cards":
      return "cards";
    case "own-rules":
    case "rule":
    case "guide":
      return "reading";
    default:
      return "vocabulary";
  }
}

const GENERAL_ALIAS = "general";

export const canonicalPromptSlug = (slug: string): string =>
  slug === GENERAL_ALIAS ? GENERAL_SLUG : slug;

export const rulePathOf = (path: string): string =>
  path.replace(/^\/+/, "").replace(/^prompts\//, "");

const encodePath = (path: string): string =>
  path.split("/").filter(Boolean).map(encodeURIComponent).join("/");

export const OWN_DOMAIN = "local";

export const flowStageId = (order: number): string => `stage-${order}`;

const isOwnFilter = ({ domain, scope }: ListFilter): boolean =>
  domain === OWN_DOMAIN || (scope !== undefined && !CANONICAL_VOCAB_SCOPES.includes(scope));

type Query = Readonly<Record<string, string | number | boolean | null | undefined>>;

const readQuery = (query = ""): Query => Object.fromEntries(new URLSearchParams(query));

const asksForOwn = (view = ""): boolean =>
  (new URLSearchParams(view).get("in") ?? "").split(",").includes(OWN_DOMAIN);

function withQuery(path: string, query: Query, sel: readonly string[]): string {
  const parts = Object.entries(query).flatMap(([key, value]) => {
    if (value === null || value === undefined || value === "" || value === false) return [];
    return `${key}=${encodeURIComponent(value === true ? "1" : String(value))}`;
  });
  if (sel.length > 0) parts.push(`sel=${sel.map(encodeURIComponent).join(",")}`);
  return parts.length > 0 ? `${path}?${parts.join("&")}` : path;
}

function pathAndQuery(route: AppRoute): readonly [path: string, query: Query] {
  switch (route.kind) {
    case "prompt":
      return [
        `#/prompts/${route.slug === GENERAL_SLUG ? GENERAL_ALIAS : encodeURIComponent(route.slug)}`,
        {},
      ];
    case "cards":
      return [
        route.card ? `#/cards/${encodeURIComponent(route.card)}` : "#/cards",
        { stage: route.card ? null : route.stage },
      ];
    case "own-rules":
      return ["#/rules/own", {}];
    case "rule":
      return [`#/rules/${encodePath(rulePathOf(route.rulePath))}`, { section: route.section }];
    case "guide":
      return [`#/guides/${encodeURIComponent(route.slug)}`, { section: route.section }];
    case "vocab-lists":
      return route.filter || route.view
        ? ["#/vocabulary/lists", { ...route.filter, ...readQuery(route.view) }]
        : ["#/vocabulary", {}];
    case "vocab-domain":
      return [`#/vocabulary/domains/${encodeURIComponent(route.domainSlug)}`, {}];
    case "vocab-list":
      return [
        `#/vocabulary/${encodeURIComponent(route.domainSlug)}/${encodeURIComponent(route.slug)}`,
        { section: route.section },
      ];
    case "vocab-presets":
      return ["#/vocabulary/presets", readQuery(route.view)];
    case "vocab-preset":
      return ["#/vocabulary/presets", { preset: route.presetId }];
    case "vocab-flows":
      return ["#/vocabulary/flows", {}];
    case "vocab-flow":
      return [`#/vocabulary/flows/${encodeURIComponent(route.flowId)}`, { stage: route.stage }];
  }
}

export function href(route: AppRoute): string {
  const [path, query] = pathAndQuery(route);
  return withQuery(path, query, []);
}

export function withoutView(route: AppRoute): AppRoute {
  if (route.kind === "vocab-lists") return TAB_STARTS.vocabulary;
  return route.kind === "vocab-presets" ? { kind: "vocab-presets" } : route;
}

export const withoutSection = (address: string): string => address.split("?section=", 1)[0] ?? "";

type Library = Pick<Manifest, "prompts" | "cards" | "vocabularies" | "vocabPresets">;

interface Switches {
  readonly slugs: readonly string[];
  readonly library: Library;
}

export function switchesInLibrary({ kind }: AppRoute, { slugs, library }: Switches): string[] {
  const shipped = kind === "cards" ? library.cards : library.vocabularies;
  const known = new Set(shipped.map(({ slug }) => slug));
  return [...new Set(slugs)].filter((slug) => known.has(slug));
}

export function buildShareUrl(baseHref: string, route: AppRoute, switches?: Switches): string {
  const [path, query] = pathAndQuery(route);
  const sel = switches ? switchesInLibrary(route, switches) : [];
  return `${baseHref.split(/[?#]/, 1)[0] ?? ""}${withQuery(path, query, sel)}`;
}

export function isInLibrary(route: AppRoute, library: Library): boolean {
  switch (route.kind) {
    case "prompt":
      return route.slug === GENERAL_SLUG || library.prompts.some(({ slug }) => slug === route.slug);
    case "vocab-list":
      return library.vocabularies.some(({ slug }) => slug === route.slug);
    case "vocab-preset":
      return library.vocabPresets.some(({ id }) => id === route.presetId);
    case "vocab-lists":
      return !isOwnFilter(route.filter ?? {});
    case "vocab-presets":
      return !asksForOwn(route.view);
    case "own-rules":
      return false;
    case "cards":
    case "rule":
    case "guide":
    case "vocab-domain":
    case "vocab-flows":
    case "vocab-flow":
      return true;
  }
}

export function defaultPagesBaseUrl(repo: string): string {
  const [rawOwner = "", rawName = ""] = repo.trim().split("/");
  const owner = rawOwner.trim().toLowerCase();
  if (!owner) return "/";
  const name = rawName.trim();
  return name ? `https://${owner}.github.io/${name}/` : `https://${owner}.github.io/`;
}
