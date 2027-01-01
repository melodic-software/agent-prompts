import fs from "node:fs";
import path from "node:path";

import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };
import { splitTableRow } from "../src/domain/tableRow.ts";

const ANYTIME_STAGE = taxonomy.cardStages.anytime;
const CARD_STAGE_ORDER = [...taxonomy.cardStages.lifecycle, ANYTIME_STAGE];

function parseCardRow(line, catalogOrder) {
  if (!line.startsWith("| `")) return null;
  const cols = splitTableRow(line);
  if (cols.length < 5) return null;
  const stage = cols[0].replace(/^`|`$/g, "").trim();
  const cardMatch = /\[[^\]]+\]\(([^)\s]+\.md)\)/.exec(cols[1] ?? "");
  if (!cardMatch?.[1]) return null;
  const slug = path.basename(cardMatch[1], ".md");
  const backgroundMatch = /\[[^\]]+\]\(([^)\s#]+\.md)(?:#[^)\s]+)?\)/.exec(cols[4] ?? "");
  const background = backgroundMatch?.[0] ?? "";
  const backgroundRel = backgroundMatch?.[1]?.trim() ?? "";
  const backgroundPath = backgroundRel
    ? path.posix.normalize(path.posix.join("prompts/cards", backgroundRel))
    : "";
  const stageOrder = CARD_STAGE_ORDER.indexOf(stage);
  if (stageOrder < 0) throw new Error(`Invalid card stage "${stage}" for ${slug}`);
  return {
    slug,
    stage,
    stageOrder,
    catalogOrder,
    isAnytime: stage === ANYTIME_STAGE,
    title: cols[2].trim(),
    whenToUse: cols[3].trim(),
    backgroundPath,
    background,
  };
}

export function buildCards({ repoDir, listSortedMarkdown, readDocFile }) {
  const cardsDir = path.join(repoDir, "prompts/cards");
  if (!fs.existsSync(cardsDir)) return [];
  const readmePath = path.join(cardsDir, "README.md");
  if (!fs.existsSync(readmePath)) throw new Error("Missing prompts/cards/README.md");
  const entries = [];
  let rowIndex = 0;
  for (const rawLine of readDocFile("prompts/cards/README.md").content.split(/\r?\n/)) {
    const parsed = parseCardRow(rawLine.trim(), rowIndex);
    if (parsed) {
      entries.push(parsed);
      rowIndex += 1;
    }
  }
  const diskFiles = listSortedMarkdown("prompts/cards").filter((f) => f !== "README.md");
  const diskSlugs = new Set(diskFiles.map((f) => f.slice(0, -3)));
  const catalogSlugs = new Set(entries.map((e) => e.slug));
  for (const e of entries) {
    if (!diskSlugs.has(e.slug)) throw new Error(`Card in README missing file: ${e.slug}.md`);
  }
  for (const s of diskSlugs) {
    if (!catalogSlugs.has(s)) throw new Error(`Card file missing from README: ${s}.md`);
  }
  return entries.map((meta) => {
    const relPath = `prompts/cards/${meta.slug}.md`;
    const { content, lines, bytes, updatedAt } = readDocFile(relPath);
    const words = content.trim() ? content.trim().split(/\s+/).length : 0;
    return { ...meta, path: relPath, words, lines: lines.length, bytes, updatedAt, content };
  });
}
