import type { DocLinkTarget, Manifest, RuleDoc, VocabDoc } from "./types.ts";

export interface MarkdownRenderOptions {
  readonly docsByPath?: ReadonlyMap<string, DocLinkTarget>;
  readonly rulesDocs?: readonly RuleDoc[];
  readonly currentDocPath?: string;
  readonly githubBaseBlobUrl: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function decodeBasicEntities(value: string): string {
  return value
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&quot;", '"');
}

export function formatInlineCodeHtml(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
}

export function slugifyHeading(text: string): string {
  const plain = decodeBasicEntities(text)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[*_~]+/g, "")
    .replace(/<[^>]+>/g, "")
    .trim()
    .toLowerCase();

  return plain
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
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

export function buildDocsByPath(
  manifest: Manifest,
  localVocabs: readonly VocabDoc[] = [],
): ReadonlyMap<string, DocLinkTarget> {
  const map = new Map<string, DocLinkTarget>();
  for (const doc of manifest.rulesDocs) {
    map.set(doc.path, { tab: "rules", id: doc.id, path: doc.path });
  }
  if (manifest.vocabularyIndex) {
    map.set(manifest.vocabularyIndex.path, {
      tab: "vocabulary",
      id: "__index__",
      path: manifest.vocabularyIndex.path,
    });
  }
  map.set("prompts/vocabulary/flows.md", {
    tab: "vocabulary",
    id: "__flows__",
    path: "prompts/vocabulary/flows.md",
  });
  for (const domain of manifest.vocabDomains ?? []) {
    map.set(domain.path, {
      tab: "vocabulary",
      id: `domain:${domain.slug}`,
      path: domain.path,
    });
  }
  for (const vocab of manifest.vocabularies ?? []) {
    map.set(vocab.path, { tab: "vocabulary", id: vocab.slug, path: vocab.path });
  }
  for (const local of localVocabs) {
    if (local.path) {
      map.set(local.path, { tab: "vocabulary", id: local.slug, path: local.path });
    }
  }
  for (const guide of manifest.guides ?? []) {
    map.set(guide.path, { tab: "guides", id: guide.slug, path: guide.path });
  }
  return map;
}

function buildFallbackDocsMap(rulesDocs: readonly RuleDoc[]): ReadonlyMap<string, DocLinkTarget> {
  const map = new Map<string, DocLinkTarget>();
  for (const doc of rulesDocs) {
    map.set(doc.path, { tab: "rules", id: doc.id, path: doc.path });
  }
  return map;
}

function resolveDocTarget(
  relPath: string,
  docsByPath: ReadonlyMap<string, DocLinkTarget>,
  currentDocPath: string | undefined,
): { readonly target: DocLinkTarget | null; readonly normalizedPath: string } {
  const normalized = normalizePosixPath(currentDocPath, relPath);
  const direct = docsByPath.get(normalized);
  if (direct) return { target: direct, normalizedPath: normalized };

  const stripped = relPath.replace(/^\.\//, "").replace(/^\/+/, "");
  const fallbackCandidates = [stripped, `prompts/${stripped}`, stripped.replace(/^\.\.\//, "")];
  for (const candidate of fallbackCandidates) {
    const hit = docsByPath.get(candidate);
    if (hit) return { target: hit, normalizedPath: candidate };
  }
  return { target: null, normalizedPath: normalized || stripped.replace(/^\.\.\//, "") };
}

function formatEmphasis(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
}

function renderInlineMarkdown(
  escapedLine: string,
  docsByPath: ReadonlyMap<string, DocLinkTarget>,
  currentDocPath: string | undefined,
  githubBaseBlobUrl: string,
): string {
  const codeSlots: string[] = [];
  const linkSlots: string[] = [];
  const stashLink = (html: string): string => {
    const idx = linkSlots.length;
    linkSlots.push(html);
    return `%%MDLINK${idx}%%`;
  };

  let s = escapedLine.replace(/`([^`]+)`/g, (_, content: string) => {
    const idx = codeSlots.length;
    codeSlots.push(`<code>${content}</code>`);
    return `%%MDCODE${idx}%%`;
  });

  s = s.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, (_, label: string, url: string) =>
    stashLink(
      `<a href="${url}" target="_blank" rel="noopener noreferrer">${formatEmphasis(label)}</a>`,
    ),
  );

  s = s.replace(/\[([^\]]+)\]\((#[^)\s]+)\)/g, (_, label: string, anchor: string) =>
    stashLink(`<a href="${anchor}" class="md-anchor-link">${formatEmphasis(label)}</a>`),
  );

  s = s.replace(
    /\[([^\]]+)\]\(([^)\s#]+\.md)(#[^)\s]+)?\)/g,
    (_, label: string, rel: string, rawHash: string | undefined) => {
      const hash = rawHash ? rawHash.slice(1) : "";
      const relRaw = decodeBasicEntities(rel);
      const formattedLabel = formatEmphasis(label);
      const { target, normalizedPath } = resolveDocTarget(relRaw, docsByPath, currentDocPath);
      if (target) {
        const hashAttr = hash ? ` data-open-hash="${hash}"` : "";
        return stashLink(
          `<button type="button" class="md-rel-link" data-open-doc="${escapeHtml(`${target.tab}:${target.id}`)}"${hashAttr}>${formattedLabel}</button>`,
        );
      }
      const suffix = hash ? `#${hash}` : "";
      return stashLink(
        `<a href="${escapeHtml(`${githubBaseBlobUrl}/${normalizedPath}`)}${suffix}" target="_blank" rel="noopener noreferrer">${formattedLabel}</a>`,
      );
    },
  );

  s = s.replace(/(^|[\s(])(https?:\/\/[^\s<)]+)/g, (_, prefix: string, url: string) => {
    return `${prefix}${stashLink(`<a href="${url}" target="_blank" rel="noopener noreferrer">${url}</a>`)}`;
  });

  s = formatEmphasis(s);
  s = s.replace(/%%MDLINK(\d+)%%/g, (_, idx: string) => linkSlots[Number(idx)] ?? "");
  return s.replace(/%%MDCODE(\d+)%%/g, (_, idx: string) => codeSlots[Number(idx)] ?? "");
}

function splitTableRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll("\\|", "|"));
}

const TABLE_DIVIDER_RE = /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/;

function isParagraphBoundary(cur: string): boolean {
  return (
    !cur.trim() ||
    /^```/.test(cur) ||
    /^(#{1,6})\s+\S/.test(cur) ||
    /^(\s*[-*_]\s*){3,}$/.test(cur) ||
    /^\s*[-*]\s+/.test(cur) ||
    /^\s*\d+\.\s+/.test(cur) ||
    cur.startsWith("&gt; ")
  );
}

function consumeFence(lines: readonly string[], start: number): { html: string; next: number } {
  const info = (lines[start] ?? "").slice(3).trim();
  const lang = (info.split(/\s+/)[0] ?? "").replace(/[^a-zA-Z0-9_-]/g, "");
  const buf: string[] = [];
  let i = start + 1;
  while (i < lines.length && !/^```\s*$/.test(lines[i] ?? "")) {
    buf.push(lines[i] ?? "");
    i++;
  }
  const classAttr = lang ? ` class="language-${lang}"` : "";
  return { html: `<pre><code${classAttr}>${buf.join("\n")}</code></pre>`, next: i + 1 };
}

function consumeQuote(
  lines: readonly string[],
  start: number,
  inline: (s: string) => string,
): { html: string; next: number } {
  const buf: string[] = [];
  let i = start;
  while (i < lines.length && (lines[i] ?? "").startsWith("&gt;")) {
    buf.push((lines[i] ?? "").replace(/^&gt;\s?/, ""));
    i++;
  }
  return {
    html: `<blockquote>${buf.map((b) => `<p>${inline(b)}</p>`).join("")}</blockquote>`,
    next: i,
  };
}

function consumeTable(
  lines: readonly string[],
  start: number,
  inline: (s: string) => string,
): { html: string; next: number } {
  const headers = splitTableRow(lines[start] ?? "");
  let i = start + 2;
  const rows: string[][] = [];
  while (i < lines.length && (lines[i] ?? "").includes("|") && (lines[i] ?? "").trim()) {
    rows.push(splitTableRow(lines[i] ?? ""));
    i++;
  }
  const headHtml = headers.map((h) => `<th>${inline(h)}</th>`).join("");
  const bodyHtml = rows
    .map((r) => `<tr>${r.map((c) => `<td>${inline(c)}</td>`).join("")}</tr>`)
    .join("");
  return {
    html: `<div class="md-table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`,
    next: i,
  };
}

function consumeList(
  lines: readonly string[],
  start: number,
  ordered: boolean,
  inline: (s: string) => string,
): { html: string; next: number } {
  const pattern = ordered ? /^\s*\d+\.\s+/ : /^\s*[-*]\s+/;
  const tag = ordered ? "ol" : "ul";
  const items: string[] = [];
  let i = start;
  while (i < lines.length && pattern.test(lines[i] ?? "")) {
    items.push((lines[i] ?? "").replace(pattern, ""));
    i++;
  }
  return {
    html: `<${tag}>${items.map((it) => `<li>${inline(it)}</li>`).join("")}</${tag}>`,
    next: i,
  };
}

function consumeParagraph(
  lines: readonly string[],
  start: number,
  inline: (s: string) => string,
): { html: string; next: number } {
  const pLines: string[] = [];
  let i = start;
  while (i < lines.length && !isParagraphBoundary(lines[i] ?? "")) {
    pLines.push(lines[i] ?? "");
    i++;
  }
  if (i === start) {
    pLines.push(lines[start] ?? "");
    i = start + 1;
  }
  return { html: `<p>${inline(pLines.join(" "))}</p>`, next: i };
}

function nextUniqueHeadingId(rawHeading: string, counts: Map<string, number>): string {
  const base = slugifyHeading(rawHeading) || "section";
  const seen = counts.get(base) ?? 0;
  counts.set(base, seen + 1);
  return seen === 0 ? base : `${base}-${seen}`;
}

function consumeBlock(
  lines: readonly string[],
  i: number,
  inline: (s: string) => string,
  headingCounts: Map<string, number>,
): { html: string | null; next: number } {
  const line = lines[i] ?? "";
  if (/^```/.test(line)) return consumeFence(lines, i);
  if (!line.trim()) return { html: null, next: i + 1 };
  if (/^(\s*[-*_]\s*){3,}$/.test(line)) return { html: "<hr />", next: i + 1 };
  const headingMatch = /^(#{1,6})\s+(.+)$/.exec(line);
  if (headingMatch?.[1] && headingMatch[2]) {
    const lvl = headingMatch[1].length;
    const id = nextUniqueHeadingId(headingMatch[2], headingCounts);
    return {
      html: `<h${lvl} id="${escapeHtml(id)}">${inline(headingMatch[2])}</h${lvl}>`,
      next: i + 1,
    };
  }
  if (line.startsWith("&gt; ")) return consumeQuote(lines, i, inline);
  if (line.includes("|") && TABLE_DIVIDER_RE.test(lines[i + 1] ?? "")) {
    return consumeTable(lines, i, inline);
  }
  if (/^\s*[-*]\s+/.test(line)) return consumeList(lines, i, false, inline);
  if (/^\s*\d+\.\s+/.test(line)) return consumeList(lines, i, true, inline);
  return consumeParagraph(lines, i, inline);
}

export function renderMarkdownHtml(
  rawMd: string,
  optionsOrRules: MarkdownRenderOptions | readonly RuleDoc[],
  legacyGithubBaseBlobUrl?: string,
): string {
  if (!rawMd.trim()) return '<p class="field-hint">Empty document.</p>';

  const isLegacy = Array.isArray(optionsOrRules);
  const githubBaseBlobUrl = isLegacy
    ? (legacyGithubBaseBlobUrl ?? "")
    : (optionsOrRules as MarkdownRenderOptions).githubBaseBlobUrl;
  const currentDocPath = isLegacy
    ? undefined
    : (optionsOrRules as MarkdownRenderOptions).currentDocPath;
  const docsByPath = isLegacy
    ? buildFallbackDocsMap(optionsOrRules as readonly RuleDoc[])
    : ((optionsOrRules as MarkdownRenderOptions).docsByPath ??
      buildFallbackDocsMap((optionsOrRules as MarkdownRenderOptions).rulesDocs ?? []));

  const inline = (s: string) =>
    renderInlineMarkdown(s, docsByPath, currentDocPath, githubBaseBlobUrl);
  const lines = escapeHtml(rawMd.replaceAll("\r\n", "\n")).split("\n");
  const headingCounts = new Map<string, number>();
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const block = consumeBlock(lines, i, inline, headingCounts);
    if (block.html !== null) out.push(block.html);
    i = block.next;
  }

  return out.join("\n");
}
