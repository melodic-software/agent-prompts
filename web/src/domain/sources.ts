import type {
  Manifest,
  Profile,
  PromptItem,
  RefPin,
  RuleDoc,
  SourceFileEntry,
  VocabDoc,
} from "./types.ts";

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
  return { id: `custom-${Date.now()}`, name: "New profile", ...createProfileDefaults() };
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
      "Standing universal operating rules with your active profile defaults and an optional ad-hoc task brief.",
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

function buildGeneralSourceFiles(manifest: Manifest): Record<string, SourceFileEntry> {
  const { standalone, selfContained, remoteTask } = manifest.composerStarters;
  return Object.fromEntries(
    [standalone, selfContained, remoteTask].map((starter) => [fileNameOf(starter.path), starter]),
  );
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
  return map;
}

function buildBaseSourceFiles(
  manifest: Manifest,
  item: PromptItem,
): Record<string, SourceFileEntry> {
  if (item.kind === "general") return buildGeneralSourceFiles(manifest);
  if (item.kind !== "workflow") return buildTaskSourceFiles(item);
  const map: Record<string, SourceFileEntry> = {
    [item.primaryFile]: { path: item.primaryPath, content: item.promptMd ?? "" },
  };
  if (item.starterPath) map["starter.md"] = { path: item.starterPath, content: item.readmeMd };
  return map;
}

function appendRuleSourceFiles(
  map: Record<string, SourceFileEntry>,
  extraRuleDocs: readonly RuleDoc[],
): void {
  for (const ruleDoc of extraRuleDocs) {
    const key = ruleDoc.path.replace(/^prompts\//, "");
    if (!map[key]) map[key] = { path: ruleDoc.path, content: ruleDoc.content };
  }
}

function appendVocabSourceFiles(
  map: Record<string, SourceFileEntry>,
  attachedVocabs: readonly VocabDoc[],
): void {
  for (const vocab of attachedVocabs) {
    const key = vocab.isLocal
      ? `local-vocab/${vocab.slug}.md`
      : vocab.path
        ? vocab.path.replace(/^prompts\//, "")
        : `vocabulary/${vocab.slug}.md`;
    map[key] = { path: vocab.isLocal ? null : vocab.path, content: vocab.content };
  }
}

export function buildSourceFilesMap(
  manifest: Manifest,
  item: PromptItem,
  attachedVocabs: readonly VocabDoc[] = [],
  extraRuleDocs: readonly RuleDoc[] = [],
): Record<string, SourceFileEntry> {
  const map = buildBaseSourceFiles(manifest, item);
  appendRuleSourceFiles(map, extraRuleDocs);
  appendVocabSourceFiles(map, attachedVocabs);
  return map;
}
