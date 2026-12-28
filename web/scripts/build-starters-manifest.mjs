import path from "node:path";

import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };
import { splitTableRow } from "../src/domain/tableRow.ts";

const STARTERS_DIR = "starters";
const INDEX_PATH = `${STARTERS_DIR}/README.md`;
const RULES_SOURCE_RE = /\/(prompts\/(?:references|workflows)\/[\w-]+\.md)/;

function parseStarterRow(line) {
  if (!line.startsWith("| [")) return null;
  const [link = "", summary = ""] = splitTableRow(line);
  const fileName = /\]\(([\w-]+\.md)\)/.exec(link)?.[1];
  return fileName ? { fileName, summary } : null;
}

function titleFromSlug(slug) {
  const words = slug.replaceAll("-", " ");
  return `${words[0].toUpperCase()}${words.slice(1)}`;
}

export function readStarters(ctx) {
  const rows = ctx.readText(INDEX_PATH).split(/\r?\n/).map(parseStarterRow).filter(Boolean);
  const listed = rows.map((row) => row.fileName).sort((a, b) => a.localeCompare(b));
  const onDisk = ctx.listSortedMarkdown(STARTERS_DIR).filter((f) => f !== "README.md");
  if (listed.join() !== onDisk.join()) {
    throw new Error(`${INDEX_PATH} lists [${listed}] but ${STARTERS_DIR}/ holds [${onDisk}]`);
  }
  return rows.map(({ fileName, summary }) => {
    const starterPath = `${STARTERS_DIR}/${fileName}`;
    const content = ctx.readText(starterPath);
    const slug = path.basename(fileName, ".md");
    return {
      slug,
      title: titleFromSlug(slug),
      summary: summary.replaceAll("**", ""),
      starterPath,
      content,
      sourcePath: RULES_SOURCE_RE.exec(content)?.[1] ?? null,
    };
  });
}

export function selectComposerStarters(starters) {
  const select = (slug) => {
    const starter = starters.find((candidate) => candidate.slug === slug);
    if (!starter) throw new Error(`prompts/taxonomy.json names an unknown starter: ${slug}`);
    return { path: starter.starterPath, content: starter.content };
  };
  const { standalone, selfContained, remoteTask } = taxonomy.composerStarters;
  return {
    standalone: select(standalone),
    selfContained: select(selfContained),
    remoteTask: select(remoteTask),
  };
}
