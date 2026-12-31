import fs from "node:fs";
import path from "node:path";

import { splitTableRow } from "../src/domain/tableRow.ts";
import { extractPreviewTerms } from "../src/domain/vocabGraph.ts";

export const FLOWS_DIRNAME = "flows";
export const RESERVED_VOCAB_DIRS = new Set([FLOWS_DIRNAME]);

const VOCAB_ROOT_REL = "prompts/vocabulary";
const VOCAB_INDEX_REL = `${VOCAB_ROOT_REL}/README.md`;
const FLOWS_DIR_REL = `${VOCAB_ROOT_REL}/${FLOWS_DIRNAME}`;
const FLOWS_INDEX_REL = `${FLOWS_DIR_REL}/README.md`;
const LEGACY_FLOWS_FILE_REL = `${VOCAB_ROOT_REL}/flows.md`;
const TABLE_DIVIDER_RE = /^\|\s*:?-{3,}:?\s*\|/;
const SLUG_TOKEN_RE = /\[[^\]]+\]\((?:(?:\.\.\/)?[a-z0-9-]+\/)?([a-z0-9-]+)\.md\)|`([a-z0-9-]+)`/g;
const LINKED_SLICE_RE = /\[[^\]]+\]\((\.\.\/)?([a-z0-9-]+)\/([a-z0-9-]+)\.md\)/g;
const FLOW_INDEX_LINK_RE = /^\[([^\]]+)\]\(([a-z0-9]+(?:-[a-z0-9]+)*)\.md\)$/;

function isTableDataRow(line, headerCell) {
  return line.startsWith("|") && !line.startsWith("| :---") && !line.startsWith(`| ${headerCell}`);
}

function slugifyId(value) {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

function extractSlugsFromCell(cell) {
  const slugs = [];
  const seen = new Set();
  for (const match of (cell ?? "").matchAll(SLUG_TOKEN_RE)) {
    const slug = match[1] ?? match[2];
    if (slug && !seen.has(slug)) {
      seen.add(slug);
      slugs.push(slug);
    }
  }
  return slugs;
}

function extractLinkedSliceRefs(cell) {
  const refs = [];
  for (const match of (cell ?? "").matchAll(LINKED_SLICE_RE)) {
    if (match[2] && match[3]) {
      refs.push({ hasParentPrefix: Boolean(match[1]), domainSlug: match[2], slug: match[3] });
    }
  }
  return refs;
}

export function parseVocabPresetRow(line, domainSlug) {
  if (!isTableDataRow(line, "Preset")) return null;
  const cols = splitTableRow(line);
  const name = cols[0];
  const slugs = extractSlugsFromCell(cols[1]);
  const summary = cols[2] ?? "";
  if (!name || slugs.length === 0) return null;
  return { id: slugifyId(name), name, summary, slugs, domainSlug };
}

function parseVocabSectionLines(readmeContent, targetSection) {
  const lines = [];
  let active = false;
  for (const rawLine of readmeContent.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      active = line.slice(3).trim() === targetSection;
      continue;
    }
    if (active) lines.push(line);
  }
  return lines;
}

function parseRootDomainRow(line) {
  if (!isTableDataRow(line, "Domain")) return null;
  const cols = splitTableRow(line);
  const fiveColLink = /\[([^\]]+)\]\(([a-z0-9-]+)\/README\.md\)/.exec(cols[2] ?? "");
  const family = cols[1];
  if (cols.length !== 5 || !family || !fiveColLink?.[2]) {
    throw new Error(
      `Invalid root ## Domains row (expected 5 columns with non-empty Family): ${line}`,
    );
  }
  const slug = fiveColLink[2];
  return { slug, title: cols[0], family, familySlug: slugifyId(family), summary: cols[4] };
}

export function parseRootVocabularyReadme(readmeContent) {
  const domains = parseVocabSectionLines(readmeContent, "Domains")
    .map(parseRootDomainRow)
    .filter(Boolean);
  const rootPresets = parseVocabSectionLines(readmeContent, "Presets")
    .map((line) => parseVocabPresetRow(line, null))
    .filter(Boolean);
  return { domains, rootPresets };
}

function parseFlowModifierLine(line) {
  const match = /^-\s+\*\*Modifier\s+`([^`]+)`\s*\(Stages?\s+([0-9,\s]+)\):?\*\*:?\s*(.+)$/i.exec(
    line,
  );
  if (!match?.[1] || !match[2] || !match[3]) return null;
  const label = match[1].trim();
  const stages = match[2]
    .split(",")
    .map((token) => Number(token.trim()))
    .filter((num) => Number.isInteger(num));
  const slugs = extractSlugsFromCell(match[3]);
  const linkedRefs = extractLinkedSliceRefs(match[3]);
  if (!label || stages.length === 0 || slugs.length === 0) return null;
  return { id: slugifyId(label), label, stages, slugs, linkedRefs };
}

function stripWrappingBold(text) {
  return text
    .trim()
    .replace(/^\*\*(.+)\*\*$/, "$1")
    .trim();
}

function parseFlowStageRow(line) {
  if (!line.startsWith("|") || line.startsWith("| :---") || /^\|\s*Stage\b/i.test(line)) {
    return null;
  }
  const cols = splitTableRow(line);
  if (cols.length < 5) return null;
  const stageCell = stripWrappingBold(cols[0]);
  const stageMatch = /^(?:Stage\s+)?(\d+)[.:)\s-]+(.+)$/i.exec(stageCell);
  if (!stageMatch?.[1] || !stageMatch[2]) return null;
  const order = Number(stageMatch[1]);
  const name = stripWrappingBold(stageMatch[2]);
  const goal = cols[1];
  const roles = cols[2]
    .split(",")
    .map((r) => r.trim())
    .filter(Boolean);
  const slugs = extractSlugsFromCell(cols[3]);
  const linkedRefs = extractLinkedSliceRefs(cols[3]);
  const exitGate = cols[4];
  if (!name || slugs.length === 0) return null;
  return { order, name, isPrevis: order === 1, goal, roles, slugs, exitGate, linkedRefs };
}

function finalizeParsedFlow(draft) {
  if (draft.stages.length === 0) {
    throw new Error(`Flow "${draft.name}" (${draft.path}) defines no stages`);
  }
  const sortedStages = [...draft.stages].sort((a, b) => a.order - b.order);
  return {
    id: draft.id,
    path: draft.path,
    name: draft.name,
    summary: draft.summaryLines.join(" ").trim(),
    modifiers: draft.modifiers.map(({ linkedRefs, ...modifier }) => modifier),
    stages: sortedStages.map(({ linkedRefs, ...stage }) => stage),
    linkedRefs: [
      ...draft.modifiers.flatMap((m) => m.linkedRefs),
      ...sortedStages.flatMap((s) => s.linkedRefs),
    ],
  };
}

function applyFlowBodyLine(current, line) {
  if (line.startsWith("|")) {
    const stage = parseFlowStageRow(line);
    if (stage) current.stages.push(stage);
    return;
  }
  if (line.startsWith("- ")) {
    const mod = parseFlowModifierLine(line);
    if (mod) current.modifiers.push(mod);
    return;
  }
  if (current.stages.length === 0 && current.modifiers.length === 0) {
    current.summaryLines.push(line);
  }
}

function parseFlowIndexRow(line) {
  const cols = splitTableRow(line);
  const name = cols[0];
  const linkMatch = FLOW_INDEX_LINK_RE.exec(cols[1] ?? "");
  if (cols.length < 3 || !name || !linkMatch?.[2]) {
    throw new Error(
      `Invalid flows index row (expected "| Archetype | [<slug>.md](<slug>.md) | ..."): ${line}`,
    );
  }
  const id = linkMatch[2];
  return { id, name, file: `${id}.md`, path: `${FLOWS_DIR_REL}/${id}.md` };
}

export function parseVocabFlowIndex(content) {
  const entries = [];
  const seenIds = new Set();
  let inTable = false;

  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!inTable) {
      if (line.startsWith("| Archetype")) inTable = true;
      continue;
    }
    if (!line.startsWith("|")) {
      inTable = false;
      continue;
    }
    if (TABLE_DIVIDER_RE.test(line)) continue;
    const entry = parseFlowIndexRow(line);
    if (seenIds.has(entry.id)) {
      throw new Error(`Duplicate flow entry "${entry.id}" in ${FLOWS_INDEX_REL}`);
    }
    seenIds.add(entry.id);
    entries.push(entry);
  }

  return entries;
}

function splitFlowHeaderAndBody(content) {
  let name = "";
  const bodyLines = [];
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!name) {
      if (line.startsWith("# ")) name = line.slice(2).trim();
      continue;
    }
    if (line && !line.startsWith("#")) bodyLines.push(line);
  }
  return { name, bodyLines };
}

export function parseVocabFlowFile(content, meta) {
  const flowId = meta?.id ?? "";
  const flowPath = meta?.path ?? `${FLOWS_DIR_REL}/${flowId}.md`;
  const { name, bodyLines } = splitFlowHeaderAndBody(content);

  if (!name) {
    throw new Error(`Flow file "${flowPath}" is missing an H1 "# <Archetype>" heading`);
  }

  const derivedId = slugifyId(name);
  if (flowId && derivedId !== flowId) {
    throw new Error(`Flow file "${flowPath}" H1 "${name}" does not match slug "${flowId}"`);
  }

  const draft = {
    id: flowId || derivedId,
    path: flowPath,
    name,
    summaryLines: [],
    modifiers: [],
    stages: [],
  };
  for (const line of bodyLines) {
    applyFlowBodyLine(draft, line);
  }
  return finalizeParsedFlow(draft);
}

export function buildVocabFlows(ctx) {
  if (fs.existsSync(path.join(ctx.repoDir, LEGACY_FLOWS_FILE_REL))) {
    throw new Error(
      `Legacy monolithic ${LEGACY_FLOWS_FILE_REL} must be removed; use ${FLOWS_DIR_REL}/ instead`,
    );
  }

  const indexAbs = path.join(ctx.repoDir, FLOWS_INDEX_REL);
  if (!fs.existsSync(indexAbs)) {
    return [];
  }

  const indexEntries = parseVocabFlowIndex(ctx.readText(FLOWS_INDEX_REL));
  const indexedFileSet = new Set(indexEntries.map((entry) => entry.file));
  const diskFiles = ctx.listSortedMarkdown(FLOWS_DIR_REL).filter((file) => file !== "README.md");
  const diskFileSet = new Set(diskFiles);

  for (const entry of indexEntries) {
    if (!diskFileSet.has(entry.file)) {
      throw new Error(`Flows index ${FLOWS_INDEX_REL} references missing file ${entry.file}`);
    }
  }
  for (const diskFile of diskFiles) {
    if (!indexedFileSet.has(diskFile)) {
      throw new Error(`Flow file ${FLOWS_DIR_REL}/${diskFile} is missing from ${FLOWS_INDEX_REL}`);
    }
  }

  return indexEntries.map((entry) => {
    const parsed = parseVocabFlowFile(ctx.readText(entry.path), { id: entry.id, path: entry.path });
    if (parsed.name !== entry.name) {
      throw new Error(
        `Flow "${entry.id}" H1 "${parsed.name}" does not match ${FLOWS_INDEX_REL} label "${entry.name}"`,
      );
    }
    return parsed;
  });
}

function parseDomainEntryRow(line, context) {
  if (!isTableDataRow(line, "Title")) return null;
  const cols = splitTableRow(line);
  if (cols.length < 5) return null;
  const linkMatch = /\[([^\]]+)\]\(([^)\s]+\.md)\)/.exec(cols[1]);
  if (!linkMatch?.[2]) return null;
  const slug = path.basename(linkMatch[2], ".md");
  const scope = cols[2]
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const related = extractSlugsFromCell(cols[3]);
  return {
    title: cols[0],
    slug,
    domainSlug: context.domainSlug,
    domain: context.domainTitle,
    cluster: context.domainTitle,
    subGroup: context.subGroup,
    tierOrder: context.tierOrder,
    scope,
    related,
    summary: cols[4],
  };
}

function listSubGroups(ungrouped, subGroups, domainSlug) {
  if (subGroups.length === 0) return [ungrouped];
  if (ungrouped.count === 0) return subGroups;
  throw new Error(
    `prompts/vocabulary/${domainSlug}/README.md lists ${ungrouped.count} file(s) above the first ### heading`,
  );
}

export function parseDomainReadme(domainMeta, readmeContent, helpers) {
  const rawLines = readmeContent.split(/\r?\n/);
  const h1Title = helpers.firstLineTitle(rawLines) || domainMeta.title;
  const summary = helpers.parseReadmeSummary(rawLines) || domainMeta.summary;
  const entries = [];
  const subGroups = [];
  const ungrouped = { name: h1Title, count: 0, tierOrder: 0 };
  let currentSubGroup = ungrouped;
  let inPresets = false;

  for (const rawLine of rawLines.slice(1)) {
    const line = rawLine.trim();
    if (line.startsWith("## ")) {
      inPresets = line.slice(3).trim() === "Presets";
      continue;
    }
    if (inPresets) continue;
    if (line.startsWith("### ")) {
      currentSubGroup = { name: line.slice(4).trim(), count: 0, tierOrder: subGroups.length };
      subGroups.push(currentSubGroup);
      continue;
    }
    const entry = parseDomainEntryRow(line, {
      domainSlug: domainMeta.slug,
      domainTitle: h1Title,
      subGroup: currentSubGroup.name,
      tierOrder: currentSubGroup.tierOrder,
    });
    if (entry) {
      entries.push(entry);
      currentSubGroup.count += 1;
    }
  }

  const presets = parseVocabSectionLines(readmeContent, "Presets")
    .map((line) => parseVocabPresetRow(line, domainMeta.slug))
    .filter(Boolean);

  return {
    title: h1Title,
    summary,
    entries,
    subGroups: listSubGroups(ungrouped, subGroups, domainMeta.slug).map(({ name, count }) => ({
      name,
      count,
    })),
    presets,
  };
}

function extractVocabStats(content) {
  const headings = [];
  let termCount = 0;
  let skippingContents = false;

  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    const headingMatch = /^##\s+(.+)$/.exec(trimmed);
    if (headingMatch?.[1]) {
      const headingText = headingMatch[1].trim();
      skippingContents = headingText.toLowerCase() === "contents";
      if (!skippingContents) headings.push(headingText);
      continue;
    }
    if (skippingContents) continue;
    const bulletMatch = /^\s*[-*]\s+(.+)$/.exec(line);
    if (bulletMatch?.[1]) {
      termCount += 1;
    }
  }
  return { headings, termCount };
}

function buildDomainVocabDocs(ctx, domainMeta, helpers) {
  const readmeRelPath = `prompts/vocabulary/${domainMeta.slug}/README.md`;
  if (!fs.existsSync(path.join(ctx.repoDir, readmeRelPath))) {
    throw new Error(`Missing domain index: ${readmeRelPath}`);
  }
  const readme = ctx.readDocFile(readmeRelPath);
  const parsed = parseDomainReadme(domainMeta, readme.content, helpers);
  const entrySlugSet = new Set(parsed.entries.map((e) => e.slug));
  const diskFiles = ctx
    .listSortedMarkdown(`prompts/vocabulary/${domainMeta.slug}`)
    .filter((f) => f !== "README.md");
  const diskSlugSet = new Set(diskFiles.map((f) => f.slice(0, -3)));

  for (const entry of parsed.entries) {
    if (!diskSlugSet.has(entry.slug)) {
      throw new Error(`Domain index ${readmeRelPath} references missing file ${entry.slug}.md`);
    }
  }
  for (const diskSlug of diskSlugSet) {
    if (!entrySlugSet.has(diskSlug)) {
      throw new Error(
        `Vocabulary file prompts/vocabulary/${domainMeta.slug}/${diskSlug}.md is missing from ${readmeRelPath}`,
      );
    }
  }

  const docs = parsed.entries.map((meta) => {
    const relPath = `prompts/vocabulary/${domainMeta.slug}/${meta.slug}.md`;
    const { content, lines, bytes, updatedAt } = ctx.readDocFile(relPath);
    const { headings, termCount } = extractVocabStats(content);
    return {
      id: meta.slug,
      slug: meta.slug,
      title: meta.title,
      path: relPath,
      domainSlug: meta.domainSlug,
      domain: meta.domain,
      familySlug: domainMeta.familySlug,
      cluster: meta.cluster,
      subGroup: meta.subGroup,
      tierOrder: meta.tierOrder,
      scope: meta.scope,
      related: meta.related,
      previewTerms: extractPreviewTerms(content),
      summary: meta.summary,
      headings,
      termCount,
      lines: lines.length,
      bytes,
      updatedAt,
      content,
    };
  });

  const scopes = Array.from(new Set(docs.flatMap((doc) => doc.scope)));
  const domain = {
    slug: domainMeta.slug,
    title: parsed.title,
    family: domainMeta.family,
    familySlug: domainMeta.familySlug,
    summary: parsed.summary,
    path: readmeRelPath,
    subGroups: parsed.subGroups,
    scopes,
    vocabCount: docs.length,
    lines: readme.lines.length,
    bytes: readme.bytes,
    updatedAt: readme.updatedAt,
    content: readme.content,
  };

  return { domain, docs, presets: parsed.presets };
}

function collectUniqueVocabSlugs(vocabularies) {
  const globalSlugSet = new Set();
  for (const vocab of vocabularies) {
    if (globalSlugSet.has(vocab.slug)) {
      throw new Error(`Duplicate global vocabulary slug: "${vocab.slug}"`);
    }
    globalSlugSet.add(vocab.slug);
  }
  return globalSlugSet;
}

function validateRelatedSlugs(vocabularies, globalSlugSet) {
  for (const vocab of vocabularies) {
    for (const rel of vocab.related) {
      if (!globalSlugSet.has(rel)) {
        throw new Error(
          `Vocabulary "${vocab.slug}" (${vocab.path}) references unknown related slug "${rel}"`,
        );
      }
    }
  }
}

function validateVocabPresets(vocabPresets, globalSlugSet) {
  const presetIds = new Set();
  for (const preset of vocabPresets) {
    if (presetIds.has(preset.id)) {
      throw new Error(`Duplicate vocabulary preset id: "${preset.id}"`);
    }
    presetIds.add(preset.id);
    for (const slug of preset.slugs) {
      if (!globalSlugSet.has(slug)) {
        throw new Error(`Preset "${preset.name}" references unknown vocabulary slug "${slug}"`);
      }
    }
  }
}

function validateFlowSlugs(flow, slugList, label, bySlug) {
  for (const slug of slugList) {
    if (!bySlug.has(slug)) {
      throw new Error(
        `Flow "${flow.name}" (${label}) references unknown vocabulary slug "${slug}"`,
      );
    }
  }
}

function validateFlowLinkedRefs(flow, bySlug) {
  for (const ref of flow.linkedRefs ?? []) {
    if (!ref.hasParentPrefix) {
      throw new Error(
        `Flow "${flow.name}" links "${ref.domainSlug}/${ref.slug}.md" without required "../" prefix`,
      );
    }
    const target = bySlug.get(ref.slug);
    if (!target) {
      throw new Error(`Flow "${flow.name}" links unknown vocabulary slug "${ref.slug}"`);
    }
    if (target.domainSlug !== ref.domainSlug) {
      throw new Error(
        `Flow "${flow.name}" links "../${ref.domainSlug}/${ref.slug}.md" but actual domain is "${target.domainSlug}"`,
      );
    }
  }
}

function validateSingleFlow(flow, bySlug) {
  for (const stage of flow.stages) {
    validateFlowSlugs(flow, stage.slugs, `Stage ${stage.order}: ${stage.name}`, bySlug);
  }
  for (const mod of flow.modifiers) {
    validateFlowSlugs(flow, mod.slugs, `Modifier ${mod.label}`, bySlug);
  }
  validateFlowLinkedRefs(flow, bySlug);
}

export function validateVocabFlows(vocabFlows, vocabularies) {
  const bySlug = new Map(vocabularies.map((v) => [v.slug, v]));
  const flowIds = new Set();

  for (const flow of vocabFlows) {
    if (flowIds.has(flow.id)) {
      throw new Error(`Duplicate vocabulary flow id: "${flow.id}"`);
    }
    flowIds.add(flow.id);
    validateSingleFlow(flow, bySlug);
  }
}

function validateVocabReferences(vocabularies, vocabPresets, vocabFlows) {
  const globalSlugSet = collectUniqueVocabSlugs(vocabularies);
  validateRelatedSlugs(vocabularies, globalSlugSet);
  validateVocabPresets(vocabPresets, globalSlugSet);
  validateVocabFlows(vocabFlows, vocabularies);
}

function listVocabDomainDirs(ctx) {
  const vocabRootAbs = ctx.resolveSafePath(VOCAB_ROOT_REL);
  return fs
    .readdirSync(vocabRootAbs, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && !RESERVED_VOCAB_DIRS.has(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b));
}

export function buildVocabData(ctx, helpers) {
  const vocabularyIndex = helpers.readRuleDoc(ctx, VOCAB_INDEX_REL, "Vocabulary");
  const { domains: rootDomains, rootPresets } = parseRootVocabularyReadme(vocabularyIndex.content);

  const indexedDomainSlugs = new Set();
  for (const domainMeta of rootDomains) {
    if (RESERVED_VOCAB_DIRS.has(domainMeta.slug)) {
      throw new Error(
        `Reserved vocabulary directory "${domainMeta.slug}" cannot be listed as a domain`,
      );
    }
    indexedDomainSlugs.add(domainMeta.slug);
  }

  for (const diskDomain of listVocabDomainDirs(ctx)) {
    if (!indexedDomainSlugs.has(diskDomain)) {
      throw new Error(
        `Vocabulary domain directory ${VOCAB_ROOT_REL}/${diskDomain} is missing from ${VOCAB_INDEX_REL}`,
      );
    }
  }

  const vocabDomains = [];
  const vocabularies = [];
  const domainPresets = [];

  for (const domainMeta of rootDomains) {
    const { domain, docs, presets } = buildDomainVocabDocs(ctx, domainMeta, helpers);
    vocabDomains.push(domain);
    vocabularies.push(...docs);
    domainPresets.push(...presets);
  }

  const parsedFlows = buildVocabFlows(ctx);
  const vocabPresets = [...rootPresets, ...domainPresets];
  validateVocabReferences(vocabularies, vocabPresets, parsedFlows);

  return {
    vocabDomains,
    vocabularies,
    vocabPresets,
    vocabFlows: parsedFlows.map(({ linkedRefs, ...flow }) => flow),
    vocabularyIndex,
  };
}
