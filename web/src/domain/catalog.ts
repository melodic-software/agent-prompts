import { type AppRoute, buildShareUrl, defaultPagesBaseUrl } from "./routing.ts";
import { rawBaseUrl } from "./sources.ts";
import type { Manifest, ParamSpec, PromptItem, RuleDoc } from "./types.ts";

const CATALOG_SCHEMA_VERSION = 1;

type CatalogParam = Pick<ParamSpec, "name" | "default" | "allowed">;

interface CatalogItem {
  readonly id: string;
  readonly kind: string;
  readonly title: string;
  readonly summary: string;
  readonly category: string;
  readonly path: string;
  readonly rawUrl: string;
  readonly pageUrl: string;
  readonly params: readonly CatalogParam[];
}

export interface Catalog {
  readonly $schema: string;
  readonly schemaVersion: number;
  readonly repo: string;
  readonly commit: string;
  readonly items: readonly CatalogItem[];
}

interface CatalogEntry extends Omit<CatalogItem, "id" | "rawUrl" | "pageUrl" | "params"> {
  readonly slug: string;
  readonly route: AppRoute;
  readonly params?: readonly ParamSpec[];
}

const RULE_KIND_BY_FOLDER: Readonly<Record<string, string>> = {
  adapters: "adapter",
  references: "reference",
  starters: "starter",
  workflows: "workflow",
};

function fileSlug(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1).replace(/\.md$/, "");
}

function ruleKind(path: string): string {
  return RULE_KIND_BY_FOLDER[path.split("/").at(-2) ?? ""] ?? "rule";
}

function promptEntry(prompt: PromptItem): CatalogEntry {
  return {
    slug: fileSlug(prompt.kind === "task" ? prompt.slug : prompt.primaryPath),
    kind: prompt.kind === "task" ? "task" : ruleKind(prompt.primaryPath),
    title: prompt.title,
    summary: prompt.summary,
    category: prompt.category,
    path: prompt.primaryPath,
    route: { kind: "prompt", slug: prompt.slug, sel: [] },
    params: prompt.params,
  };
}

function ruleEntry(doc: RuleDoc): CatalogEntry {
  return {
    slug: fileSlug(doc.path),
    kind: ruleKind(doc.path),
    title: doc.title,
    summary:
      /^# [^\n]+\n+((?:[^#\-\n][^\n]*(?:\n|$))+)/
        .exec(doc.content)?.[1]
        ?.trim()
        .replace(/\n/g, " ") ?? "",
    category: doc.group,
    path: doc.path,
    route: { kind: "rule", rulePath: doc.path, section: null },
  };
}

function listEntries(manifest: Manifest): readonly CatalogEntry[] {
  const prompts = manifest.prompts.map(promptEntry);
  const composable = new Set(prompts.map((entry) => entry.path));
  return [
    ...prompts,
    ...manifest.rulesDocs.filter((doc) => !composable.has(doc.path)).map(ruleEntry),
    ...manifest.cards.map((card) => ({
      slug: card.slug,
      kind: "card",
      title: card.title,
      summary: card.whenToUse,
      category: card.stage,
      path: card.path,
      route: { kind: "cards", stage: "all", sel: [card.slug] } as const,
    })),
    ...manifest.vocabularies.map((vocab) => ({
      slug: vocab.slug,
      kind: "vocabulary",
      title: vocab.title,
      summary: vocab.summary,
      category: vocab.domain,
      path: vocab.path,
      route: {
        kind: "vocab-slice",
        domainSlug: vocab.domainSlug,
        sliceSlug: vocab.slug,
        sel: [],
      } as const,
    })),
    ...manifest.vocabDomains.map((domain) => ({
      slug: domain.slug,
      kind: "vocabulary-domain",
      title: domain.title,
      summary: domain.summary,
      category: domain.family,
      path: domain.path,
      route: { kind: "vocab-domains", domainSlug: domain.slug, sel: [] } as const,
    })),
    ...manifest.vocabFlows.map((flow) => ({
      slug: flow.id,
      kind: "vocabulary-flow",
      title: flow.name,
      summary: flow.summary,
      category: "Guided flows",
      path: flow.path,
      route: { kind: "vocab-flows", flowId: flow.id, sel: [] } as const,
    })),
    ...manifest.guides.map((guide) => ({
      slug: guide.slug,
      kind: "guide",
      title: guide.title,
      summary: guide.summary,
      category: guide.category,
      path: guide.path,
      route: { kind: "guide", slug: guide.slug, section: null } as const,
    })),
  ];
}

export function hasCommit({ headSha }: Pick<Manifest, "headSha">): boolean {
  return /^[0-9a-f]{7,40}$/.test(headSha);
}

export function buildCatalog(manifest: Manifest): Catalog {
  if (!hasCommit(manifest)) throw new Error("Cannot pin the catalog: no Git commit found.");
  const rawBase = rawBaseUrl(manifest, "sha");
  const pageBase = defaultPagesBaseUrl(manifest.repo);
  return {
    $schema: `${pageBase}catalog.schema.json`,
    schemaVersion: CATALOG_SCHEMA_VERSION,
    repo: manifest.repo,
    commit: manifest.headSha,
    items: listEntries(manifest).map(({ slug, route, params = [], ...entry }) => ({
      id: `${entry.kind}:${slug}`,
      ...entry,
      rawUrl: `${rawBase}/${entry.path}`,
      pageUrl: buildShareUrl(pageBase, route),
      params: params.map(({ name, default: defaultValue, allowed }) => ({
        name,
        default: defaultValue,
        allowed,
      })),
    })),
  };
}
