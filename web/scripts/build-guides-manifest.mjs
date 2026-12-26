import fs from "node:fs";
import path from "node:path";

import { splitTableRow } from "../src/domain/markdown.ts";

export function buildGuides({
  repoDir,
  listSortedMarkdown,
  readDocFile,
  firstLineTitle,
  parseReadmeSummary,
}) {
  const guidesDir = path.join(repoDir, "guides");
  if (!fs.existsSync(guidesDir)) return [];
  const readmePath = path.join(guidesDir, "README.md");
  const metaMap = new Map();
  let rowCount = 0;

  if (fs.existsSync(readmePath)) {
    for (const rawLine of readDocFile("guides/README.md").content.split(/\r?\n/)) {
      const line = rawLine.trim();
      if (!line.startsWith("| [")) continue;
      const cols = splitTableRow(line);
      const linkMatch = /\[([^\]]+)\]\(([^)\s]+\.md)\)/.exec(cols[0] ?? "");
      if (!linkMatch?.[2]) continue;
      const slug = path.basename(linkMatch[2], ".md");
      metaMap.set(slug, {
        order: rowCount,
        title: linkMatch[1].trim(),
        category: cols[1],
        summary: cols[2],
      });
      rowCount += 1;
    }
  }

  const files = listSortedMarkdown("guides").filter((f) => f !== "README.md");
  const guides = files.map((file) => {
    const slug = file.slice(0, -3);
    const relPath = `guides/${file}`;
    const { content, lines, bytes, updatedAt } = readDocFile(relPath);
    const meta = metaMap.get(slug);
    return {
      id: slug,
      slug,
      title: meta?.title || firstLineTitle(lines),
      category: meta?.category || "Guide",
      summary: meta?.summary || parseReadmeSummary(lines),
      path: relPath,
      lines: lines.length,
      bytes,
      updatedAt,
      content,
    };
  });

  const catalogOrder = (guide) => metaMap.get(guide.slug)?.order ?? Number.MAX_SAFE_INTEGER;
  return guides.sort((a, b) => catalogOrder(a) - catalogOrder(b) || a.slug.localeCompare(b.slug));
}
