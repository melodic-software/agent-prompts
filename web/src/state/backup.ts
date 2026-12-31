import type { BackupPayload, PromptItem, VocabDoc } from "../domain/types.ts";
import { extractPreviewTerms, extractVocabMetadata } from "../domain/vocabulary.ts";
import {
  normalizeCustomPresets,
  normalizeCustomProfiles,
  normalizeLocalPrompts,
  normalizeLocalVocabs,
  normalizeUniversalProfile,
} from "./storage.ts";

type ImportedBackup = {
  readonly [Key in keyof BackupPayload]?: BackupPayload[Key] | undefined;
};

export function exportBackupJson(payload: Omit<BackupPayload, "version">): void {
  const json = JSON.stringify({ version: 1, ...payload }, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = "agent-prompts-local-backup.json";
  anchor.click();
  URL.revokeObjectURL(url);
}

export function readBackupJsonFile(
  file: File,
  onSuccess: (parsed: ImportedBackup) => void,
  onError: () => void,
): void {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result)) as Partial<BackupPayload>;
      const normalizedUniversal = parsed.universalProfile
        ? normalizeUniversalProfile(parsed.universalProfile)
        : undefined;
      const normalizedCustom = Array.isArray(parsed.customProfiles)
        ? normalizeCustomProfiles(parsed.customProfiles)
        : undefined;
      const normalizedLocalVocabs = Array.isArray(parsed.localVocabs)
        ? normalizeLocalVocabs(parsed.localVocabs)
        : undefined;
      const normalizedCustomPresets = Array.isArray(parsed.customVocabPresets)
        ? normalizeCustomPresets(parsed.customVocabPresets)
        : undefined;
      onSuccess({
        ...parsed,
        localPrompts: Array.isArray(parsed.localPrompts)
          ? normalizeLocalPrompts(parsed.localPrompts)
          : undefined,
        universalProfile: normalizedUniversal,
        customProfiles: normalizedCustom,
        localVocabs: normalizedLocalVocabs,
        customVocabPresets: normalizedCustomPresets,
        temporaryRules:
          typeof parsed.temporaryRules === "string" ? parsed.temporaryRules : undefined,
      });
    } catch {
      onError();
    }
  };
  reader.readAsText(file);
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
