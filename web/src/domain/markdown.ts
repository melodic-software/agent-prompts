import type { RuleDoc } from "./types.ts";

export function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export function formatInlineCodeHtml(text: string): string {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code class="inline-code">$1</code>');
}

export function resolveRuleIdFromRelative(
  href: string,
  rulesDocs: readonly RuleDoc[],
): string | null {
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
    return `\u0000CODE${idx}\u0000`;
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

  return s.replace(/\u0000CODE(\d+)\u0000/g, (_, idx: string) => codeSlots[Number(idx)] ?? "");
}

function splitTableRow(row: string): string[] {
  return row
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split(/(?<!\\)\|/)
    .map((cell) => cell.trim().replaceAll("\\|", "|"));
}

export function renderMarkdownHtml(
  rawMd: string,
  rulesDocs: readonly RuleDoc[],
  githubBaseBlobUrl: string,
): string {
  if (!rawMd.trim()) return '<p class="field-hint">Empty document.</p>';

  const escaped = escapeHtml(rawMd.replaceAll("\r\n", "\n"));
  const lines = escaped.split("\n");
  const out: string[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i] ?? "";

    if (/^```(\S*)\s*$/.test(line)) {
      const buf: string[] = [];
      i++;
      while (i < lines.length && !/^```\s*$/.test(lines[i] ?? "")) {
        buf.push(lines[i] ?? "");
        i++;
      }
      i++;
      out.push(`<pre><code>${buf.join("\n")}</code></pre>`);
      continue;
    }

    if (!line.trim()) {
      i++;
      continue;
    }

    if (/^(\s*[-*_]\s*){3,}$/.test(line)) {
      out.push("<hr />");
      i++;
      continue;
    }

    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(line);
    if (headingMatch?.[1] && headingMatch[2]) {
      const lvl = headingMatch[1].length;
      out.push(
        `<h${lvl}>${renderInlineMarkdown(headingMatch[2], rulesDocs, githubBaseBlobUrl)}</h${lvl}>`,
      );
      i++;
      continue;
    }

    if (line.startsWith("&gt; ")) {
      const buf: string[] = [];
      while (i < lines.length && (lines[i] ?? "").startsWith("&gt;")) {
        buf.push((lines[i] ?? "").replace(/^&gt;\s?/, ""));
        i++;
      }
      out.push(
        `<blockquote>${buf.map((b) => `<p>${renderInlineMarkdown(b, rulesDocs, githubBaseBlobUrl)}</p>`).join("")}</blockquote>`,
      );
      continue;
    }

    const nextLine = lines[i + 1] ?? "";
    if (
      line.includes("|") &&
      /^\s*\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?\s*$/.test(nextLine)
    ) {
      const headers = splitTableRow(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && (lines[i] ?? "").includes("|") && (lines[i] ?? "").trim()) {
        rows.push(splitTableRow(lines[i] ?? ""));
        i++;
      }
      const headHtml = headers
        .map((h) => `<th>${renderInlineMarkdown(h, rulesDocs, githubBaseBlobUrl)}</th>`)
        .join("");
      const bodyHtml = rows
        .map(
          (r) =>
            `<tr>${r.map((c) => `<td>${renderInlineMarkdown(c, rulesDocs, githubBaseBlobUrl)}</td>`).join("")}</tr>`,
        )
        .join("");
      out.push(
        `<div class="md-table-wrap"><table><thead><tr>${headHtml}</tr></thead><tbody>${bodyHtml}</tbody></table></div>`,
      );
      continue;
    }

    if (/^\s*[-*]\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*[-*]\s+/.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^\s*[-*]\s+/, ""));
        i++;
      }
      out.push(
        `<ul>${items.map((it) => `<li>${renderInlineMarkdown(it, rulesDocs, githubBaseBlobUrl)}</li>`).join("")}</ul>`,
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(/^\s*\d+\.\s+/, ""));
        i++;
      }
      out.push(
        `<ol>${items.map((it) => `<li>${renderInlineMarkdown(it, rulesDocs, githubBaseBlobUrl)}</li>`).join("")}</ol>`,
      );
      continue;
    }

    const pLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i] ?? "";
      if (
        !cur.trim() ||
        /^```/.test(cur) ||
        /^(#{1,4})\s+/.test(cur) ||
        /^(\s*[-*_]\s*){3,}$/.test(cur) ||
        /^\s*[-*]\s+/.test(cur) ||
        /^\s*\d+\.\s+/.test(cur) ||
        cur.startsWith("&gt; ")
      ) {
        break;
      }
      pLines.push(cur);
      i++;
    }
    out.push(`<p>${renderInlineMarkdown(pLines.join(" "), rulesDocs, githubBaseBlobUrl)}</p>`);
  }

  return out.join("\n");
}
