import { createDefaultUniversalProfile } from "../domain/assemble.ts";
import type { Profile, PromptItem } from "../domain/types.ts";

export interface BackupPayload {
  readonly version: number;
  readonly universalProfile: Profile;
  readonly customProfiles: readonly Profile[];
  readonly localPrompts: readonly PromptItem[];
  readonly pinned: readonly string[];
}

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
  onSuccess: (parsed: Partial<BackupPayload>) => void,
  onError: () => void,
): void {
  const reader = new FileReader();
  reader.onload = () => {
    try {
      const parsed = JSON.parse(String(reader.result)) as Partial<BackupPayload>;
      const normalizedUniversal = parsed.universalProfile
        ? {
            ...createDefaultUniversalProfile(),
            ...parsed.universalProfile,
            id: "universal",
            name: "Universal",
            builtin: true,
          }
        : undefined;
      onSuccess({
        ...parsed,
        universalProfile: normalizedUniversal,
      });
    } catch {
      onError();
    }
  };
  reader.readAsText(file);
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
  const baseSlug = payload.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
  const slug = payload.existingSlug ?? `local-${baseSlug || "prompt"}-${Date.now() % 1000}`;

  return {
    isNew: payload.existingSlug === null,
    item: {
      slug,
      kind: "task",
      title: payload.title,
      summary: payload.summary,
      category: payload.category,
      slot: payload.slot,
      status: "active",
      supersededBy: null,
      deprecationNote: null,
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
      references: [],
      isLocal: true,
    },
  };
}
