import { keepIdentity } from "../domain/changes.ts";
import { countLines, pluralizeLines } from "../domain/ownRules.ts";
import type { BackupPayload, PromptItem, VocabDoc } from "../domain/types.ts";
import { extractPreviewTerms, extractVocabMetadata } from "../domain/vocabulary.ts";
import {
  isRecord,
  nonEmptyStringArray,
  normalizeCustomPresets,
  normalizeCustomProfiles,
  normalizeLocalPrompts,
  normalizeLocalVocabs,
  normalizeUniversalProfile,
} from "./storage.ts";

const BACKUP_VERSION = 1;

export type BackupContents = {
  readonly [Key in Exclude<keyof BackupPayload, "version">]?: BackupPayload[Key];
};

export interface BackupReview {
  readonly fileName: string;
  readonly contents: BackupContents;
  /** What an import would replace, for example "temporary rules (130 lines, then 1 line)". */
  readonly replaces: readonly string[];
}

export function downloadText(name: string, text: string): void {
  const blob = new Blob([text], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

export function exportBackupJson(payload: Omit<BackupPayload, "version">): void {
  downloadText(
    "agent-prompts-local-backup.json",
    JSON.stringify({ version: BACKUP_VERSION, ...payload }, null, 2),
  );
}

/** The saved parts in the text of a backup file, or null when it is not a backup of this page. */
export function parseBackup(text: string): BackupContents | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw) || raw.version !== BACKUP_VERSION) return null;
  const contents: BackupContents = {
    ...(isRecord(raw.universalProfile)
      ? { universalProfile: normalizeUniversalProfile(raw.universalProfile) }
      : {}),
    ...(Array.isArray(raw.customProfiles)
      ? { customProfiles: normalizeCustomProfiles(raw.customProfiles) }
      : {}),
    ...(Array.isArray(raw.localPrompts)
      ? { localPrompts: normalizeLocalPrompts(raw.localPrompts) }
      : {}),
    ...(Array.isArray(raw.localVocabs)
      ? { localVocabs: normalizeLocalVocabs(raw.localVocabs) }
      : {}),
    ...(Array.isArray(raw.customVocabPresets)
      ? { customVocabPresets: normalizeCustomPresets(raw.customVocabPresets) }
      : {}),
    ...(Array.isArray(raw.pinned) ? { pinned: nonEmptyStringArray(raw.pinned) } : {}),
    ...(typeof raw.temporaryRules === "string" ? { temporaryRules: raw.temporaryRules } : {}),
  };
  return Object.keys(contents).length > 0 ? contents : null;
}

const describeRules = (text: string): string => pluralizeLines(countLines(text));

function describeReplacements(contents: BackupContents, saved: BackupContents): string[] {
  const names = {
    temporaryRules: "temporary rules",
    universalProfile: "Universal profile",
    customProfiles: "own profiles",
    localPrompts: "own prompts",
    localVocabs: "own vocabulary lists",
    customVocabPresets: "saved presets",
    pinned: "pins",
  } as const;
  return (Object.keys(names) as (keyof typeof names)[]).flatMap((key) => {
    const next = contents[key];
    const now = saved[key];
    if (next === undefined || keepIdentity<unknown>(now, next) === now) return [];
    if (typeof next === "string") {
      return `${names[key]} (${describeRules(String(now))}, then ${describeRules(next)})`;
    }
    if (Array.isArray(next) && Array.isArray(now)) {
      return `${names[key]} (${now.length}, then ${next.length})`;
    }
    return names[key];
  });
}

export async function reviewBackup(
  file: File,
  saved: BackupContents,
): Promise<BackupReview | null> {
  const contents = parseBackup(await file.text().catch(() => ""));
  if (!contents) return null;
  return { fileName: file.name, contents, replaces: describeReplacements(contents, saved) };
}

export function makeLocalId(prefix: string, title: string, fallback: string): string {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `${prefix}-${baseSlug || fallback}-${Date.now()}`;
}

export function buildLocalPromptItem(payload: {
  readonly existingSlug: string | null;
  readonly title: string;
  readonly category: string;
  readonly slot: string;
  readonly summary: string;
  readonly body: string;
}): { readonly item: PromptItem; readonly isNew: boolean } {
  const matches = Array.from(payload.body.matchAll(/\{\{([A-Z0-9_]+)\}\}/g));
  const uniqueNames = Array.from(
    new Set(matches.map((m) => m[1]).filter((n): n is string => Boolean(n))),
  );
  const params = uniqueNames.map((name) => ({
    name,
    default: "",
    allowed: "value",
    kind: "text" as const,
    options: [] as readonly string[],
    presets: [] as readonly string[],
  }));
  const today = new Date().toISOString().slice(0, 10);
  const slug = payload.existingSlug ?? makeLocalId("local", payload.title, "prompt");

  return {
    isNew: payload.existingSlug === null,
    item: {
      slug,
      kind: "task",
      title: payload.title,
      summary: payload.summary,
      category: payload.category,
      slot: payload.slot,
      sourceLabel: "Local browser storage",
      sourceUrl: "",
      updatedAt: today,
      primaryFile: "prompt.md",
      primaryPath: "",
      readmeMd: `# ${payload.title}\n\nStored locally in browser storage.`,
      promptMd: payload.body,
      verbatimMd: null,
      harnesses: {},
      params,
      isLocal: true,
    },
  };
}

export function stripOwnTitle({ title, content }: Pick<VocabDoc, "title" | "content">): string {
  const heading = `# ${title}\n`;
  return content.startsWith(heading) ? content.slice(heading.length).trimStart() : content;
}

export function buildLocalVocabDoc(payload: {
  readonly existingSlug: string | null;
  readonly title: string;
  readonly cluster: string;
  readonly summary: string;
  readonly body: string;
}): { readonly doc: VocabDoc; readonly isNew: boolean } {
  const today = new Date().toISOString().slice(0, 10);
  const slug = payload.existingSlug ?? makeLocalId("local", payload.title, "vocab");
  const trimmedBody = payload.body.trim();
  const content = /^#\s+/.test(trimmedBody) ? trimmedBody : `# ${payload.title}\n\n${trimmedBody}`;
  const meta = extractVocabMetadata(content);
  const cluster = payload.cluster.trim() || "Custom";

  return {
    isNew: payload.existingSlug === null,
    doc: {
      id: slug,
      slug,
      title: payload.title,
      path: "",
      domainSlug: "local",
      domain: cluster,
      familySlug: "local",
      cluster,
      subGroup: "Local",
      tierOrder: 99,
      scope: ["Local"],
      related: [],
      previewTerms: extractPreviewTerms(content),
      summary: payload.summary.trim(),
      headings: meta.headings,
      termCount: meta.termCount,
      lines: meta.lines,
      bytes: meta.bytes,
      updatedAt: today,
      content,
      isLocal: true,
    },
  };
}
