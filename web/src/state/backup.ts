import { toParamSpec } from "../domain/classifyParam.ts";
import type { BackupPayload, ParamSpec, PromptItem, VocabDoc } from "../domain/types.ts";
import { extractPreviewTerms, extractVocabMetadata } from "../domain/vocabulary.ts";
import {
  isRecord,
  nonEmptyStringArray,
  normalizeCustomPresets,
  normalizeCustomProfiles,
  normalizeLocalPrompts,
  normalizeLocalVocabs,
  normalizeUniversalProfile,
  saveIfPossible,
} from "./storage.ts";

const BACKUP_VERSION = 1;

export type BackupContents = {
  readonly [Key in Exclude<keyof BackupPayload, "version">]?: BackupPayload[Key];
};

export interface BackupReview {
  readonly fileName: string;
  readonly contents: BackupContents;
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

export function parseBackup(text: string): BackupContents | null {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return null;
  }
  if (!isRecord(raw) || raw.version !== BACKUP_VERSION) return null;
  const contents = readContents(raw);
  return Object.keys(contents).length > 0 ? contents : null;
}

function readContents(raw: Record<string, unknown>): BackupContents {
  return {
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
}

export async function reviewBackup(file: File): Promise<BackupReview | null> {
  const contents = parseBackup(await file.text().catch(() => ""));
  return contents && { fileName: file.name, contents };
}

const LAST_BACKUP_KEY = "agent_prompts_backup_v1";

export interface LastBackup {
  readonly at: number;
  readonly fingerprint: string;
}

export function takeFingerprint(payload: Omit<BackupPayload, "version">): string {
  const text = JSON.stringify(readContents({ ...payload }));
  let hash = 0;
  for (let at = 0; at < text.length; at += 1) {
    hash = (Math.imul(hash, 31) + text.charCodeAt(at)) | 0;
  }
  return `${text.length}:${hash}`;
}

export function readLastBackup(): LastBackup | null {
  try {
    const raw: unknown = JSON.parse(localStorage.getItem(LAST_BACKUP_KEY) ?? "null");
    if (!isRecord(raw)) return null;
    const { at, fingerprint } = raw;
    return typeof at === "number" && typeof fingerprint === "string" ? { at, fingerprint } : null;
  } catch {
    return null;
  }
}

export function writeLastBackup(backup: LastBackup): void {
  saveIfPossible(LAST_BACKUP_KEY, backup);
}

export function askToKeepData(): void {
  void globalThis.navigator?.storage?.persist?.().catch(() => false);
}

interface OwnTextInput {
  readonly existingSlug: string | null;
  readonly title: string;
  readonly summary: string;
  readonly body: string;
}

export interface OwnPromptInput extends OwnTextInput {
  readonly category: string;
  readonly slot: string;
  readonly from: string | null;
}

export interface OwnListInput extends OwnTextInput {
  readonly cluster: string;
}

function makeLocalId(title: string, fallback: string): string {
  const baseSlug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  return `local-${baseSlug || fallback}-${Date.now()}`;
}

const today = (): string => new Date().toISOString().slice(0, 10);

function listFields(body: string, known: readonly ParamSpec[]): readonly ParamSpec[] {
  const names = Array.from(body.matchAll(/\{\{([A-Z0-9_]+)\}\}/g), ([, name = ""]) => name);
  const kept = known.filter(({ name }) => names.includes(name) || body.includes(`\`${name}\``));
  const added = [...new Set(names)].filter((name) => !kept.some((spec) => spec.name === name));
  return [...kept, ...added.map((name) => ({ name, default: "", allowed: "value" }))].map(
    toParamSpec,
  );
}

export function buildLocalPromptItem(input: OwnPromptInput, source: PromptItem | null): PromptItem {
  const { existingSlug, title, body } = input;
  return {
    slug: existingSlug ?? makeLocalId(title, "prompt"),
    kind: "task",
    title,
    summary: input.summary,
    category: input.category,
    slot: input.slot,
    sourceLabel: "Local browser storage",
    sourceUrl: "",
    updatedAt: today(),
    primaryFile: "prompt.md",
    primaryPath: "",
    readmeMd: `# ${title}\n\nStored locally in browser storage.`,
    promptMd: body,
    verbatimMd: null,
    harnesses: {},
    params: listFields(body, source?.params ?? []),
    isLocal: true,
  };
}

export function stripOwnTitle({ title, content }: Pick<VocabDoc, "title" | "content">): string {
  const heading = `# ${title}\n`;
  return content.startsWith(heading) ? content.slice(heading.length).trimStart() : content;
}

export function buildLocalVocabDoc(input: OwnListInput): VocabDoc {
  const { existingSlug, title } = input;
  const slug = existingSlug ?? makeLocalId(title, "vocab");
  const body = input.body.trim();
  const content = /^#\s+/.test(body) ? body : `# ${title}\n\n${body}`;
  const cluster = input.cluster.trim() || "Custom";
  return {
    id: slug,
    slug,
    title,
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
    summary: input.summary.trim(),
    ...extractVocabMetadata(content),
    updatedAt: today(),
    content,
    isLocal: true,
  };
}
