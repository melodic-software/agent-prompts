import { GENERAL_SLUG } from "./sources.ts";

/** Every page of the app and what its address can say about it. */
export type AppRoute =
  | { readonly kind: "prompt"; readonly slug: string }
  | {
      readonly kind: "cards";
      /** The card that is opened and scrolled into view. */
      readonly card?: string | null;
      readonly stage?: string | null;
    }
  | { readonly kind: "own-rules" }
  | { readonly kind: "rule"; readonly rulePath: string; readonly section?: string | null }
  | { readonly kind: "guide"; readonly slug: string; readonly section?: string | null }
  | {
      readonly kind: "vocab-lists";
      readonly filter?: ListFilter | null;
      /** What a person has set on the collection, as `formatView` writes it. */
      readonly view?: string;
    }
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

/** What an old address with filters asks for. Only the parts that it names are set. */
export interface ListFilter {
  readonly scope?: string;
  readonly domain?: string;
  readonly family?: string;
  readonly universal?: boolean;
}

export type Tab = "prompts" | "cards" | "vocabulary" | "reading";

/** Where a tab begins. A press on the tab that is already open leads here. */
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

export const isLocalSlug = (slug: string): boolean => /^local-(.+-\d+|vocab)$/.test(slug);

// Why: the name of a preset of the library may begin alike.
const isOwnPresetId = (id: string): boolean => /^custom-(.+-)?\d+$/.test(id);

export const canonicalPromptSlug = (slug: string): string =>
  slug === GENERAL_ALIAS ? GENERAL_SLUG : slug;

/** The path of a rule in an address: the path of its file without "prompts/". */
export const rulePathOf = (path: string): string =>
  path.replace(/^\/+/, "").replace(/^prompts\//, "");

const encodePath = (path: string): string =>
  path.split("/").filter(Boolean).map(encodeURIComponent).join("/");

/** The domain of everything that the person made. */
export const OWN_DOMAIN = "local";

const readQuery = (query = ""): Query => Object.fromEntries(new URLSearchParams(query));

type Query = Readonly<Record<string, string | number | boolean | null | undefined>>;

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

/** The address of a page inside the app. No other place writes addresses. */
export function href(route: AppRoute): string {
  const [path, query] = pathAndQuery(route);
  return withQuery(path, query, []);
}

/** The page without what a person has set on it: a change of that is no arrival at another page. */
export function withoutView(route: AppRoute): AppRoute {
  if (route.kind === "vocab-lists") return TAB_STARTS.vocabulary;
  return route.kind === "vocab-presets" ? { kind: "vocab-presets" } : route;
}

/** An address without the place on its page: the scroll position is kept under it. */
export const withoutSection = (address: string): string => address.split("?section=", 1)[0] ?? "";

/**
 * The address to send to somebody else. `switchesOn` names the cards or lists that it switches on; own lists are left
 * out, because only this browser has them.
 */
export function buildShareUrl(
  baseHref: string,
  route: AppRoute,
  switchesOn: readonly string[] = [],
): string {
  const [path, query] = pathAndQuery(route);
  const shareable = [...new Set(switchesOn)].filter((slug) => !isLocalSlug(slug));
  return `${baseHref.split(/[?#]/, 1)[0] ?? ""}${withQuery(path, query, shareable)}`;
}

/** False for things that only this browser has: a link to them would lead nobody anywhere. */
export function canBeShared(route: AppRoute): boolean {
  if (route.kind === "own-rules") return false;
  if (route.kind === "vocab-lists") return route.filter?.domain !== OWN_DOMAIN;
  if (route.kind === "prompt" || route.kind === "vocab-list") return !isLocalSlug(route.slug);
  return !(route.kind === "vocab-preset" && isOwnPresetId(route.presetId));
}

export function defaultPagesBaseUrl(repo: string): string {
  const [rawOwner = "", rawName = ""] = repo.trim().split("/");
  const owner = rawOwner.trim().toLowerCase();
  if (!owner) return "/";
  const name = rawName.trim();
  return name ? `https://${owner}.github.io/${name}/` : `https://${owner}.github.io/`;
}
