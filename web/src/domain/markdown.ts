import type { RuleDoc } from "./types.ts";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function formatInlineCodeHtml(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
}

function resolveRuleIdFromRelative(href: string, rulesDocs: readonly RuleDoc[]): string | null {
  const clean = href.replace(/^\.\//, "").replace(/^\/+/, "");
  const candidates = [clean, `prompts/${clean}`, clean.replace(/^\.\.\//, "")];
  for (const candidate of candidates) {
    const hit = rulesDocs.find((d) => d.id === candidate || d.path === candidate);
    if (hit) return hit.id;
  }
  return null;
}

function renderInlineMarkdown(
  escapedLine: string,
  rulesDocs: readonly RuleDoc[],
  githubBaseBlobUrl: string,
): string {
  const codeSlots: string[] = [];
  let s = escapedLine.replace(/`([^`]+)`/g, (_, content: string) => {
    const idx = codeSlots.length;
    codeSlots.push(`<code>${content}</code>`);
    return `%%MDCODE${idx}%%`;
  });

  s = s.replace(
    /\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g,
    '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>',
  );

  s = s.replace(/\[([^\]]+)\]\(([^)\s]+\.md)\)/g, (_, label: string, rel: string) => {
    const ruleId = resolveRuleIdFromRelative(rel, rulesDocs);
    if (ruleId) {
      return `<button type="button" class="md-rel-link" data-open-rule="${escapeHtml(ruleId)}">${label}</button>`;
    }
    const cleanRel = rel.replace(/^\.\.\//, "").replace(/^\.\//, "");
    return `<a href="${escapeHtml(`${githubBaseBlobUrl}/${cleanRel}`)}" target="_blank" rel="noopener noreferrer">${label}</a>`;
  });

  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[\s(])\*([^*\n]+)\*(?=[\s).,;:!?]|$)/g, "$1<em>$2</em>");
  s = s.replace(
    /(^|[\s(])(https?:\/\/[^\s<)]+)/g,
    '$1<a href="$2" target="_blank" rel="noopener noreferrer">$2</a>',
  );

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
    /^(#{1,4})\s+/.test(cur) ||
    /^(\s*[-*_]\s*){3,}$/.test(cur) ||
    /^\s*[-*]\s+/.test(cur) ||
    /^\s*\d+\.\s+/.test(cur) ||
    cur.startsWith("&gt; ")
  );
}

function consumeFence(lines: readonly string[], start: number): { html: string; next: number } {
  const buf: string[] = [];
  let i = start + 1;
  while (i < lines.length && !/^```\s*$/.test(lines[i] ?? "")) {
    buf.push(lines[i] ?? "");
    i++;
  }
  return { html: `<pre><code>${buf.join("\n")}</code></pre>`, next: i + 1 };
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
  return { html: `<p>${inline(pLines.join(" "))}</p>`, next: i };
}

function consumeBlock(
  lines: readonly string[],
  i: number,
  inline: (s: string) => string,
): { html: string | null; next: number } {
  const line = lines[i] ?? "";
  if (/^```(\S*)\s*$/.test(line)) return consumeFence(lines, i);
  if (!line.trim()) return { html: null, next: i + 1 };
  if (/^(\s*[-*_]\s*){3,}$/.test(line)) return { html: "<hr />", next: i + 1 };
  const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line);
  if (headingMatch?.[1] && headingMatch[2]) {
    const lvl = headingMatch[1].length;
    return { html: `<h${lvl}>${inline(headingMatch[2])}</h${lvl}>`, next: i + 1 };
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
  rulesDocs: readonly RuleDoc[],
  githubBaseBlobUrl: string,
): string {
  if (!rawMd.trim()) return '<p class="field-hint">Empty document.</p>';
  const inline = (s: string) => renderInlineMarkdown(s, rulesDocs, githubBaseBlobUrl);
  const lines = escapeHtml(rawMd.replaceAll("\r\n", "\n")).split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const block = consumeBlock(lines, i, inline);
    if (block.html !== null) out.push(block.html);
    i = block.next;
  }

  return out.join("\n");
}
