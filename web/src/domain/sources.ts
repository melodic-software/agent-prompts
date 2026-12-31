import type { Manifest, Profile, PromptItem, RefPin } from "./types.ts";

export const GENERAL_SLUG = "__general__";

export function createProfileDefaults(): Omit<Profile, "id" | "name" | "builtin" | "optInDeploy"> {
  return {
    deliveryMode: "ask-before-merge",
    contextLoading: "progressive",
    defaultScope: "",
    harness: "auto",
    outputMode: "compact",
    wrapperOn: true,
    lifecycleStage: "auto",
    customRuleRefs: [],
    defaultVocabs: [],
    url: "",
    body: "",
  };
}

export function createDefaultUniversalProfile(): Profile {
  return {
    ...createProfileDefaults(),
    id: "universal",
    name: "Universal",
    builtin: true,
    deliveryMode: "prompt-default",
    deliveryRevision: 2,
  };
}

export function createNewProfile(): Profile {
  return {
    id: `custom-${Date.now()}`,
    name: "New profile",
    ...createProfileDefaults(),
  };
}

export function createGeneralSessionItem({
  headSha,
  composerStarters: { standalone },
}: Pick<Manifest, "headSha" | "composerStarters">): PromptItem {
  return {
    slug: GENERAL_SLUG,
    kind: "general",
    title: "General session",
    summary:
      "Paste it into a coding agent to start any session: rules for good work, plus the cards and your own rules that are on here.",
    category: "Universal",
    slot: "Standalone",
    sourceLabel: "Built-in starter",
    sourceUrl: "",
    updatedAt: headSha || "latest",
    primaryFile: fileNameOf(standalone.path),
    primaryPath: standalone.path,
    readmeMd: "",
    promptMd: "",
    verbatimMd: null,
    harnesses: {},
    params: [
      {
        name: "TASK_BRIEF",
        default: "",
        allowed: "Optional task, goal, or audit request (leave blank to use Empty task behavior)",
        kind: "textarea",
        options: [],
        presets: [],
      },
      {
        name: "EMPTY_TASK_MODE",
        default: "apply-to-session",
        allowed: "`apply-to-session` | `omit` | `audit-repo`",
        kind: "segmented",
        options: ["apply-to-session", "omit", "audit-repo"],
        presets: [],
      },
    ],
  };
}

const fileNameOf = (filePath: string): string => filePath.slice(filePath.lastIndexOf("/") + 1);

export function rawBaseUrl(manifest: Manifest, refPin: RefPin): string {
  const ref = refPin === "sha" ? manifest.headSha : "main";
  return `https://raw.githubusercontent.com/${manifest.repo}/${ref}`;
}

export function blobBaseUrl(manifest: Manifest, refPin: RefPin): string {
  const ref = refPin === "sha" ? manifest.headSha : "main";
  return `https://github.com/${manifest.repo}/blob/${ref}`;
}

export function githubBlobUrl(manifest: Manifest, refPin: RefPin, relPath: string): string {
  return `${blobBaseUrl(manifest, refPin)}/${relPath}`;
}
