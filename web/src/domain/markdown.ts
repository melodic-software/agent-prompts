import MarkdownIt, { type Token } from "markdown-it";

import type { DocLinkTarget, Manifest, VocabDoc } from "./types.ts";

export interface MarkdownRenderOptions {
  readonly docsByPath?: ReadonlyMap<string, DocLinkTarget>;
  readonly currentDocPath?: string | undefined;
  readonly githubBaseBlobUrl?: string | undefined;
  readonly headingOffset?: number | undefined;
}

const CONTAINERS = [
  "p",
  "blockquote",
  "ul",
  "li",
  "table",
  "thead",
  "tbody",
  "tr",
  "th",
  "td",
  "em",
  "strong",
  "s",
] as const;

export type MarkdownLink =
  | { readonly type: "link" | "anchor"; readonly href: string }
  | {
      readonly type: "docLink";
      readonly target: DocLinkTarget;
      readonly hash: string;
    };

type MarkdownBranch =
  | MarkdownLink
  | { readonly type: (typeof CONTAINERS)[number] }
  | { readonly type: "ol"; readonly start: number | undefined }
  | { readonly type: "heading"; readonly level: number; readonly id: string };

export type MarkdownNode =
  | { readonly type: "text" | "code"; readonly text: string }
  | {
      readonly type: "codeBlock";
      readonly text: string;
      readonly language: string;
    }
  | { readonly type: "hr" | "br" }
  | (MarkdownBranch & { readonly children: readonly MarkdownNode[] });

const HTTP_URL = /^https?:\/\/[^/?#\s]/i;
const RELATIVE_URL = /^(?!\/\/)[^:/?#]*(?:[/?#]|$)/;
const markdown = new MarkdownIt({
  html: false,
  linkify: true,
  typographer: false,
});
markdown.linkify.set({ fuzzyLink: false, fuzzyEmail: false });
markdown.validateLink = (href) => HTTP_URL.test(href) || RELATIVE_URL.test(href);

function decodeBasicEntities(value: string): string {
  return value
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&");
}

export function slugifyHeading(text: string): string {
  const plain = decodeBasicEntities(text)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*_~]+/g, "")
    .trim()
    .toLowerCase();

  return plain
    .replace(/<[^<]*?>|[^\p{L}\p{N}\s-]/gu, "")
    .replace(/ /g, "-")
    .replace(/^-+|-+$/g, "");
}

export function normalizePosixPath(baseFilePath: string | undefined, relativeHref: string): string {
  const raw = relativeHref.trim();
  if (raw.startsWith("/")) {
    return raw.replace(/^\/+/, "");
  }
  const baseDirParts = baseFilePath
    ? baseFilePath.replaceAll("\\", "/").replace(/^\/+/, "").split("/").slice(0, -1).filter(Boolean)
    : [];
  const stack = [...baseDirParts];
  for (const part of raw.replaceAll("\\", "/").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") stack.pop();
    else stack.push(part);
  }
  return stack.join("/");
}

const VOCAB_FLOWS_INDEX_PATH = "prompts/vocabulary/flows/README.md";

export function buildDocsByPath(
  manifest: Manifest,
  localVocabs: readonly VocabDoc[] = [],
): ReadonlyMap<string, DocLinkTarget> {
  const map = new Map<string, DocLinkTarget>();
  for (const doc of manifest.rulesDocs) {
    map.set(doc.path, { tab: "rules", id: doc.id });
  }
  if (manifest.vocabularyIndex) {
    map.set(manifest.vocabularyIndex.path, {
      tab: "vocabulary",
      id: "__index__",
    });
  }
  map.set(VOCAB_FLOWS_INDEX_PATH, { tab: "vocabulary", id: "__flows__" });
  for (const flow of manifest.vocabFlows ?? []) {
    if (flow.path) {
      map.set(flow.path, { tab: "vocabulary", id: `flow:${flow.id}` });
    }
  }
  for (const domain of manifest.vocabDomains ?? []) {
    map.set(domain.path, { tab: "vocabulary", id: `domain:${domain.slug}` });
  }
  for (const vocab of manifest.vocabularies ?? []) {
    map.set(vocab.path, { tab: "vocabulary", id: vocab.slug });
  }
  for (const local of localVocabs) {
    if (local.path) map.set(local.path, { tab: "vocabulary", id: local.slug });
  }
  for (const guide of manifest.guides ?? []) {
    map.set(guide.path, { tab: "guides", id: guide.slug });
  }
  return map;
}

function resolveLink(href: string, options: MarkdownRenderOptions): MarkdownLink | null {
  if (!href) return null;
  if (href.startsWith("#")) return { type: "anchor", href };
  if (HTTP_URL.test(href)) return { type: "link", href };

  const hashIndex = href.indexOf("#");
  const relPath = hashIndex < 0 ? href : href.slice(0, hashIndex);
  const suffix = href.slice(relPath.length);
  const normalized = normalizePosixPath(options.currentDocPath, relPath);
  const stripped = relPath.replace(/^\.\//, "").replace(/^\/+/, "");
  const fallback = stripped.replace(/^\.\.\//, "");
  for (const candidate of [normalized, stripped, `prompts/${stripped}`, fallback]) {
    const target = options.docsByPath?.get(candidate);
    if (target) return { type: "docLink", target, hash: suffix.slice(1) };
  }
  const blob = `${options.githubBaseBlobUrl ?? ""}/${normalized || fallback}${suffix}`;
  return markdown.validateLink(blob) ? { type: "link", href: blob } : null;
}

export function nextUniqueHeadingId(rawHeading: string, counts: Map<string, number>): string {
  const base = slugifyHeading(rawHeading) || "section";
  let suffix = counts.get(base) ?? 0;
  let id = base;
  while (counts.has(id)) {
    suffix += 1;
    id = `${base}-${suffix}`;
  }
  counts.set(id, 0);
  counts.set(base, suffix);
  return id;
}

function normalizeHeadingOffset(raw: number | undefined): number {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return 0;
  return Math.max(0, Math.trunc(raw));
}

function branchFor(
  token: Token,
  next: Token | undefined,
  options: MarkdownRenderOptions,
  headingCounts: Map<string, number>,
): MarkdownBranch | null {
  if (token.type === "link_open") return resolveLink(String(token.attrGet("href") ?? ""), options);
  if (token.type === "heading_open") {
    const level = Number(token.tag.slice(1)) + normalizeHeadingOffset(options.headingOffset);
    const headingWithEntityNames = (next?.content ?? "").replaceAll("&", "&amp;");
    return {
      type: "heading",
      level: Math.min(6, level),
      id: nextUniqueHeadingId(headingWithEntityNames, headingCounts),
    };
  }
  if (token.tag === "ol") {
    const start = token.attrGet("start");
    return { type: "ol", start: start === null ? undefined : Number(start) };
  }
  const type = CONTAINERS.find((tag) => tag === token.tag);
  return type ? { type } : null;
}

function leafFor(token: Token): MarkdownNode {
  switch (token.type) {
    case "fence":
    case "code_block": {
      const language = (token.info.trim().split(/\s+/, 1)[0] ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
      return {
        type: "codeBlock",
        text: token.content.replace(/\n$/, ""),
        language,
      };
    }
    case "code_inline":
      return { type: "code", text: token.content };
    case "hr":
      return { type: "hr" };
    case "hardbreak":
      return { type: "br" };
    case "softbreak":
      return { type: "text", text: " " };
    default:
      return { type: "text", text: token.content };
  }
}

function imageLink(token: Token, options: MarkdownRenderOptions): MarkdownNode {
  const alt = (token.children ?? []).map((child) => child.content).join("");
  const link = resolveLink(String(token.attrGet("src") ?? ""), options);
  const text = { type: "text", text: alt || "Image" } as const;
  return link ? { ...link, children: [text] } : text;
}

interface FlatToken {
  readonly token: Token;
  readonly next: Token | undefined;
}

function flattenTokens(tokens: readonly Token[]): readonly FlatToken[] {
  return tokens.flatMap((token, index) => {
    if (token.hidden) return [];
    if (token.type === "inline") return flattenTokens(token.children ?? []);
    return [{ token, next: tokens[index + 1] }];
  });
}

function openBranch(nodes: MarkdownNode[], branch: MarkdownBranch | null): MarkdownNode[] {
  if (!branch) return nodes;
  const children: MarkdownNode[] = [];
  nodes.push({ ...branch, children });
  return children;
}

export function parseMarkdown(
  raw: string,
  options: MarkdownRenderOptions = {},
): readonly MarkdownNode[] {
  const headingCounts = new Map<string, number>();
  const root: MarkdownNode[] = [];
  const parents: MarkdownNode[][] = [];
  let nodes = root;
  for (const { token, next } of flattenTokens(markdown.parse(raw, {}))) {
    if (token.nesting === 1) {
      parents.push(nodes);
      nodes = openBranch(nodes, branchFor(token, next, options, headingCounts));
    } else if (token.nesting === -1) {
      nodes = parents.pop() ?? root;
    } else {
      nodes.push(token.type === "image" ? imageLink(token, options) : leafFor(token));
    }
  }
  return root;
}
