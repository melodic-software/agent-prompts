import type { Manifest, Profile, PromptItem, RefPin, SourceFileEntry, VocabDoc } from "./types.ts";

export function createDefaultUniversalProfile(): Profile {
  return {
    id: "universal",
    name: "Universal",
    builtin: true,
    deliveryMode: "ask-before-merge",
    contextLoading: "progressive",
    defaultScope: "",
    harness: "auto",
    outputMode: "inline",
    wrapperOn: true,
    voiceSteOn: false,
    defaultVocabs: [],
    url: "",
    body: "",
  };
}

export function createGeneralSessionItem(headSha: string): PromptItem {
  return {
    slug: "__general__",
    kind: "general",
    title: "General session",
    summary:
      "Standing universal operating rules with your active profile defaults and an optional ad-hoc task brief.",
    category: "Universal",
    slot: "Standalone",
    status: "active",
    supersededBy: null,
    deprecationNote: null,
    sourceLabel: "Built-in starter",
    sourceUrl: "",
    updatedAt: headSha || "latest",
    primaryFile: "standalone-universal.md",
    primaryPath: "starters/standalone-universal.md",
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
    references: [],
  };
}

export function rawBaseUrl(manifest: Manifest, refPin: RefPin): string {
  const ref = refPin === "sha" ? manifest.headSha : "main";
  return `https://raw.githubusercontent.com/${manifest.repo}/${ref}`;
}

export function githubBlobUrl(manifest: Manifest, refPin: RefPin, relPath: string): string {
  const ref = refPin === "sha" ? manifest.headSha : "main";
  return `https://github.com/${manifest.repo}/blob/${ref}/${relPath}`;
}

function buildGeneralSourceFiles(manifest: Manifest): Record<string, SourceFileEntry> {
  return {
    "standalone-universal.md": {
      path: "starters/standalone-universal.md",
      content: manifest.standalone,
    },
    "self-contained.md": {
      path: "starters/self-contained.md",
      content: manifest.selfContained,
    },
    "remote-fetch-task.md": {
      path: "starters/remote-fetch-task.md",
      content: manifest.remoteTask,
    },
  };
}

function buildTaskSourceFiles(item: PromptItem): Record<string, SourceFileEntry> {
  const map: Record<string, SourceFileEntry> = {};
  const taskPath = (rel: string) => (item.isLocal ? null : `tasks/${item.slug}/${rel}`);
  if (item.promptMd) map["prompt.md"] = { path: taskPath("prompt.md"), content: item.promptMd };
  if (item.verbatimMd) {
    map["verbatim.md"] = { path: taskPath("verbatim.md"), content: item.verbatimMd };
  }
  if (item.readmeMd) map["README.md"] = { path: taskPath("README.md"), content: item.readmeMd };
  for (const [slug, content] of Object.entries(item.harnesses)) {
    map[`harnesses/${slug}.md`] = { path: taskPath(`harnesses/${slug}.md`), content };
  }
  for (const ref of item.references) {
    map[ref.path] = { path: item.isLocal ? null : ref.path, content: ref.content };
  }
  return map;
}

export function buildSourceFilesMap(
  manifest: Manifest,
  item: PromptItem,
  attachedVocabs: readonly VocabDoc[] = [],
): Record<string, SourceFileEntry> {
  let map: Record<string, SourceFileEntry>;
  if (item.kind === "general") {
    map = buildGeneralSourceFiles(manifest);
  } else if (item.kind === "workflow") {
    map = {
      [item.primaryFile]: { path: item.primaryPath, content: item.promptMd ?? "" },
    };
    if (item.starterPath) {
      map["starter.md"] = { path: item.starterPath, content: item.readmeMd };
    }
  } else {
    map = buildTaskSourceFiles(item);
  }

  for (const vocab of attachedVocabs) {
    const key = vocab.isLocal
      ? `local-vocab/${vocab.slug}.md`
      : vocab.path
        ? vocab.path.replace(/^prompts\//, "")
        : `vocabulary/${vocab.slug}.md`;
    map[key] = { path: vocab.isLocal ? null : vocab.path, content: vocab.content };
  }
  return map;
}
