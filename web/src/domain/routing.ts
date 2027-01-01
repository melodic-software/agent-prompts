import { MERGING_CARDS } from "../taxonomy.ts";
import {
  type AppRoute,
  canonicalPromptSlug,
  type ListFilter,
  OWN_DOMAIN,
  rulePathOf,
  TAB_STARTS,
} from "./addresses.ts";
import { resolveCardStageParam } from "./cards.ts";
import type { SearchKind } from "./searchIndex.ts";
import type { Manifest, PromptItem, VocabDoc, VocabPreset } from "./types.ts";
import {
  CANONICAL_VOCAB_SCOPES,
  LEGACY_VOCAB_SLUG_ALIASES,
  resolveVocabDocs,
} from "./vocabulary.ts";

export interface Shelf {
  readonly manifest: Manifest;
  readonly localPrompts: readonly PromptItem[];
  readonly localVocabs: readonly VocabDoc[];
  readonly customVocabPresets: readonly VocabPreset[];
}

export interface MissingThing {
  readonly what:
    | "prompt"
    | "card"
    | "rule"
    | "guide"
    | "domain"
    | "list"
    | "preset"
    | "flow"
    | "page";
  readonly name: string;
}

export interface ParsedAddress {
  readonly route: AppRoute;
  readonly missing: MissingThing | null;
  readonly switchesOn: {
    readonly kind: "cards" | "lists";
    readonly slugs: readonly string[];
  } | null;
  readonly leftToPerson: readonly string[];
  readonly unknown: readonly string[];
  readonly query: string | null;
}

export const KINDS_OF_MISSING: Readonly<Record<MissingThing["what"], readonly SearchKind[]>> = {
  prompt: ["prompt"],
  card: ["card"],
  rule: ["rule"],
  guide: ["guide"],
  domain: [],
  list: ["vocabulary"],
  preset: ["preset"],
  flow: ["flow"],
  page: [],
};

const VIEW_KEYS = ["find", "sort", "group", "page"] as const;
const PRESET_KEYS = ["in", ...VIEW_KEYS] as const;

interface Found {
  readonly route: AppRoute;
  readonly missing?: MissingThing;
}

interface Context {
  readonly shelf: Shelf;
  readonly params: URLSearchParams;
}

const notFound = (what: MissingThing["what"], rest: readonly string[], route: AppRoute): Found => ({
  route,
  missing: { what, name: rest.join("/") },
});

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    return segment;
  }
}

const sectionIn = ({ params }: Context) => {
  const section = params.get("section")?.trim();
  return section ? { section } : {};
};

function readStage(params: URLSearchParams): number | null {
  const raw = params.get("stage")?.trim() ?? "";
  return /^[0-5]$/.test(raw) ? Number(raw) : null;
}

function findPrompt(rest: readonly string[], { shelf }: Context): Found {
  const [name] = rest;
  if (name === undefined) return { route: TAB_STARTS.prompts };
  const slug = canonicalPromptSlug(name);
  const known = [...shelf.manifest.prompts, ...shelf.localPrompts].some(
    (item) => item.slug === slug,
  );
  const start = TAB_STARTS.prompts;
  const isStart = start.kind === "prompt" && start.slug === slug;
  if (rest.length > 1 || !(known || isStart)) return notFound("prompt", rest, start);
  return { route: { kind: "prompt", slug } };
}

function findCard(rest: readonly string[], { shelf, params }: Context): Found {
  const [slug] = rest;
  if (slug === undefined) {
    const stage = resolveCardStageParam(params.get("stage"));
    return { route: { kind: "cards", ...(stage === "all" ? {} : { stage }) } };
  }
  const known = rest.length === 1 && shelf.manifest.cards.some((card) => card.slug === slug);
  if (!known) return notFound("card", rest, TAB_STARTS.cards);
  return { route: { kind: "cards", card: slug } };
}

function findRule(rest: readonly string[], context: Context): Found {
  const { rulesDocs } = context.shelf.manifest;
  const [first] = rulesDocs;
  if (rest.length === 0 && first) {
    return { route: { kind: "rule", rulePath: rulePathOf(first.path), ...sectionIn(context) } };
  }
  const name = rest.join("/");
  if (name === "own") return { route: { kind: "own-rules" } };
  const doc = rulesDocs.find(
    ({ id, path }) => id === name || rulePathOf(path) === rulePathOf(name),
  );
  if (!doc) return notFound("rule", rest, TAB_STARTS.reading);
  return { route: { kind: "rule", rulePath: rulePathOf(doc.path), ...sectionIn(context) } };
}

function findGuide(rest: readonly string[], context: Context): Found {
  const { guides } = context.shelf.manifest;
  const name = rest.join("/");
  const guide = name ? guides.find(({ slug, id }) => slug === name || id === name) : guides[0];
  if (!guide) return notFound("guide", rest, TAB_STARTS.reading);
  return { route: { kind: "guide", slug: guide.slug, ...sectionIn(context) } };
}

function findScope({ shelf, params }: Context): string | undefined {
  const known = [...CANONICAL_VOCAB_SCOPES, ...shelf.localVocabs.flatMap(({ scope }) => scope)];
  const asked = params.get("scope") ?? "";
  const lowered = asked.trim().toLowerCase();
  return (
    known.find((name) => name === asked) ?? known.find((name) => name.toLowerCase() === lowered)
  );
}

function readListFilter(context: Context): ListFilter | null {
  const { shelf, params } = context;
  const { vocabDomains } = shelf.manifest;
  const read = (key: string) => params.get(key)?.trim().toLowerCase() ?? "";
  const scope = findScope(context);
  const domain = [OWN_DOMAIN, ...vocabDomains.map(({ slug }) => slug)].find(
    (slug) => slug === read("domain"),
  );
  const family = vocabDomains.find(({ familySlug }) => familySlug === read("family"))?.familySlug;
  const filter: ListFilter = {
    ...(scope ? { scope } : {}),
    ...(domain ? { domain } : {}),
    ...(family ? { family } : {}),
    ...(["1", "true"].includes(read("universal")) ? { universal: true } : {}),
  };
  return Object.keys(filter).length > 0 ? filter : null;
}

function readViewIn({ params }: Context, keys: readonly string[]) {
  const set = keys.flatMap((key) => {
    const value = params.get(key)?.trim();
    return value ? [[key, value]] : [];
  });
  return set.length > 0 ? { view: new URLSearchParams(set).toString() } : {};
}

function findPresets(rest: readonly string[], context: Context): Found {
  const { shelf, params } = context;
  const all: AppRoute = { kind: "vocab-presets", ...readViewIn(context, PRESET_KEYS) };
  const { vocabPresets, vocabDomains } = shelf.manifest;
  const name = rest.join("/") || (params.get("preset")?.trim() ?? "");
  if (name) {
    const known = [...vocabPresets, ...shelf.customVocabPresets].some(({ id }) => id === name);
    return known
      ? { route: { kind: "vocab-preset", presetId: name } }
      : notFound("preset", [name], all);
  }
  const domain = vocabDomains.find(({ slug }) => slug === params.get("domain")?.trim());
  return { route: domain ? { kind: "vocab-domain", domainSlug: domain.slug } : all };
}

function findFlow(rest: readonly string[], { shelf, params }: Context): Found {
  const all: AppRoute = { kind: "vocab-flows" };
  if (rest.length === 0) return { route: all };
  const flowId = rest.join("/");
  if (!shelf.manifest.vocabFlows.some(({ id }) => id === flowId))
    return notFound("flow", rest, all);
  const stage = readStage(params);
  return { route: { kind: "vocab-flow", flowId, ...(stage === null ? {} : { stage }) } };
}

function findDomainOrList(rest: readonly string[], context: Context): Found {
  const { manifest, localVocabs } = context.shelf;
  const [first = ""] = rest;
  if (rest.length === 1 && manifest.vocabDomains.some(({ slug }) => slug === first)) {
    return { route: { kind: "vocab-domain", domainSlug: first } };
  }
  const name = rest.at(-1) ?? "";
  const slug = LEGACY_VOCAB_SLUG_ALIASES[name] ?? name;
  const doc =
    rest.length <= 2
      ? [...manifest.vocabularies, ...localVocabs].find(
          (item) => item.slug === slug || item.id === slug,
        )
      : undefined;
  if (!doc) return notFound("list", [name], TAB_STARTS.vocabulary);
  return {
    route: {
      kind: "vocab-list",
      domainSlug: doc.domainSlug,
      slug: doc.slug,
      ...sectionIn(context),
    },
  };
}

function findDomain(rest: readonly string[], context: Context): Found {
  if (rest.length === 0) return { route: TAB_STARTS.vocabulary };
  const found = findDomainOrList(rest, context);
  return found.missing && rest.length === 1
    ? notFound("domain", rest, TAB_STARTS.vocabulary)
    : found;
}

function findVocabulary(rest: readonly string[], context: Context): Found {
  const [sub, ...tail] = rest;
  switch (sub) {
    case undefined:
      return { route: TAB_STARTS.vocabulary };
    case "flows":
      return findFlow(tail, context);
    case "presets":
      return findPresets(tail, context);
    case "domains":
      return findDomain(tail, context);
    case "lists": {
      if (tail.length > 0) return findDomainOrList(tail, context);
      const filter = readListFilter(context);
      return {
        route: {
          kind: "vocab-lists",
          ...(filter ? { filter } : {}),
          ...readViewIn(context, VIEW_KEYS),
        },
      };
    }
    default:
      return findDomainOrList(rest, context);
  }
}

function findThing(segments: readonly string[], context: Context): Found {
  const [root, ...rest] = segments;
  switch (root) {
    case undefined:
      return { route: TAB_STARTS.prompts };
    case "prompts":
      return findPrompt(rest, context);
    case "cards":
      return findCard(rest, context);
    case "rules":
      return findRule(rest, context);
    case "guides":
      return findGuide(rest, context);
    case "vocabulary":
      return findVocabulary(rest, context);
    default:
      return notFound("page", segments, TAB_STARTS.prompts);
  }
}

function readSwitches({ kind }: AppRoute, { shelf, params }: Context) {
  const names = (params.get("sel") ?? "").split(",").map((name) => name.trim());
  const asked = [...new Set(names.filter(Boolean))];
  const isCards = kind === "cards";
  const takesLists = kind === "prompt" || kind.startsWith("vocab-");
  if (asked.length === 0 || !(isCards || takesLists)) {
    return { switchesOn: null, leftToPerson: [], unknown: [] };
  }
  const docs = [...shelf.manifest.vocabularies, ...shelf.localVocabs];
  const slugOf = (name: string): string | undefined =>
    isCards
      ? shelf.manifest.cards.find(({ slug }) => slug === name)?.slug
      : resolveVocabDocs(docs, [name])[0]?.slug;
  const named = [...new Set(asked.flatMap((name) => slugOf(name) ?? []))];
  const leftToPerson = named.filter((slug) => isCards && MERGING_CARDS.has(slug));
  const slugs = named.filter((slug) => !leftToPerson.includes(slug));
  const kindOfSwitch = isCards ? ("cards" as const) : ("lists" as const);
  return {
    switchesOn: slugs.length > 0 ? { kind: kindOfSwitch, slugs } : null,
    leftToPerson,
    unknown: asked.filter((name) => slugOf(name) === undefined),
  };
}

export function parseAddress(rawHash: string, shelf: Shelf): ParsedAddress | null {
  const hash = rawHash.trim();
  const isEmpty = hash === "" || hash === "#";
  if (!isEmpty && !hash.startsWith("#/")) return null;
  const [path = "", query = ""] = hash.slice(2).split(/\?(.*)/s, 2);
  const context: Context = { shelf, params: new URLSearchParams(query) };
  const { route, missing = null } = findThing(
    path.split("/").filter(Boolean).map(safeDecode),
    context,
  );
  return {
    route,
    missing,
    ...readSwitches(route, context),
    query: route.kind === "vocab-lists" ? context.params.get("q")?.trim() || null : null,
  };
}
