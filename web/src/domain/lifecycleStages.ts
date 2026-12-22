import type { EffectiveSettings, LifecycleStage, Manifest, RuleDoc } from "./types.ts";

const CODING_STYLE_REF_ID = "prompts/references/coding-style.md";

export interface LifecycleStageSpec {
  readonly id: LifecycleStage;
  readonly shortLabel: string;
  readonly label: string;
  readonly summary: string;
  readonly transitionHint: string;
  readonly moduleIds: readonly string[];
  readonly entryReconcile: string;
  readonly exitHandoff: string;
}

const AUTO_STAGE_SPEC: LifecycleStageSpec = {
  id: "auto",
  shortLabel: "Auto",
  label: "Auto router",
  summary:
    "ROOT.md 1-hop router loads triggered modules on demand (Inline uses lean offline core).",
  transitionHint: "Compact mid-subtask · Clear at stage change",
  moduleIds: [],
  entryReconcile: "",
  exitHandoff: "",
};

export const LIFECYCLE_STAGE_SPECS: readonly LifecycleStageSpec[] = [
  AUTO_STAGE_SPEC,
  {
    id: "discover",
    shortLabel: "0 Discover",
    label: "Stage 0: Discover",
    summary:
      "Problem framing, ideation, research, requirements interview, scope, and acceptance criteria.",
    transitionHint: "Compact to Stage 1, or Clear + handoff if research filled context",
    moduleIds: [
      "prompts/references/clarifying-and-scope.md",
      "prompts/references/grounding-and-evidence.md",
      "prompts/workflows/requirements-interview.md",
    ],
    entryReconcile:
      "Survey live repository state, open issues/PRs, prior briefs, and settled decisions before interviewing or proposing scope.",
    exitHandoff:
      "Persist locked problem, goals, constraints, non-goals, and acceptance criteria to disk; use /compact into Stage 1 or write a handoff note and /clear if research filled context.",
  },
  {
    id: "prototype",
    shortLabel: "1 Prototype",
    label: "Stage 1: Prototype (Pre-Vis)",
    summary:
      "Cheap throwaway wireframes, sketches, or vertical spikes validating riskiest assumptions before heavy build.",
    transitionHint: "Recommended: Handoff + /clear before Stage 2",
    moduleIds: [
      "prompts/references/clarifying-and-scope.md",
      "prompts/references/grounding-and-evidence.md",
    ],
    entryReconcile:
      "Read the Stage 0 brief, settled decisions, and live workspace state; keep artifacts explicitly throwaway and fidelity-matched.",
    exitHandoff:
      "Record approved look-and-feel or spike proof plus rejected options (negative knowledge) on disk, then /clear before Stage 2 Design.",
  },
  {
    id: "design",
    shortLabel: "2 Design",
    label: "Stage 2: Design",
    summary:
      "Technical design, module/system architecture, API/data contracts, code structure, security/scale-out, and ADRs.",
    transitionHint: "Recommended: Handoff + /clear before Stage 3",
    moduleIds: [
      "prompts/references/architecture-and-design.md",
      "prompts/references/code-craft.md",
      "prompts/references/grounding-and-evidence.md",
    ],
    entryReconcile:
      "Read Stage 0–1 brief, approved prototype/decisions, and 2–5 vetted repository exemplars before specifying contracts and boundaries.",
    exitHandoff:
      "Persist the reviewed technical design, ADRs, and file-level task contract to disk; /clear so Stage 3 Implement starts at 0% context rot.",
  },
  {
    id: "implement",
    shortLabel: "3 Implement",
    label: "Stage 3: Implement",
    summary: "Production coding, TDD, refactors, isolated worktree execution, and Stage 1 checks.",
    transitionHint: "Compact mid-wave · Clear + handoff between waves or after loops",
    moduleIds: [
      "prompts/references/code-craft.md",
      "prompts/references/execution-and-safety.md",
      "prompts/references/verification-and-quality.md",
    ],
    entryReconcile:
      "Reconcile the approved plan and any handoff file against live git status, active branch/worktree, and test output before editing—never re-litigate settled decisions.",
    exitHandoff:
      "Leave passing Stage 1 checks and a concise handoff (touched files, check ledger, rejected paths, exact next step); /compact mid-wave or /clear before Stage 4 Verify.",
  },
  {
    id: "verify",
    shortLabel: "4 Verify",
    label: "Stage 4: Verify",
    summary:
      "Stage 2 live outcome verification, author-independent adversarial code review, and 4-lens quality cleanup.",
    transitionHint: "Run in a fresh /clear session or isolated subagent",
    moduleIds: [
      "prompts/references/verification-and-quality.md",
      "prompts/workflows/review-and-audit.md",
      "prompts/references/code-craft.md",
    ],
    entryReconcile:
      "Inspect actual git diff, live runtime/UI evidence, and approved acceptance criteria directly—never trust prior session summaries without verification.",
    exitHandoff:
      "Record exact commands, verbatim pass/fail counts, live proof, and remaining defects or UNVERIFIED gaps on disk before Stage 5 Deliver.",
  },
  {
    id: "deliver",
    shortLabel: "5 Deliver",
    label: "Stage 5: Deliver",
    summary:
      "PR creation, CI/review fixes, merge, safe rollout/rollback, post-merge live check, and clean closeout.",
    transitionHint: "Write final closeout & /clear before next task",
    moduleIds: [
      "prompts/references/execution-and-safety.md",
      "prompts/references/communication-and-handoff.md",
    ],
    entryReconcile:
      "Verify final post-edit checks, PR/CI status, unresolved review threads, and clean worktree state against live remote ground truth.",
    exitHandoff:
      "Confirm merge, post-merge live check, worktree cleanup, and final handoff/follow-ups; /clear before starting unrelated work.",
  },
  {
    id: "custom",
    shortLabel: "Custom",
    label: "Custom modules",
    summary: "Pick exact reference and workflow modules to inject identically in Links or Inline.",
    transitionHint: "User-controlled session boundary",
    moduleIds: [],
    entryReconcile: "",
    exitHandoff: "",
  },
];

const STAGE_BY_ID = new Map<LifecycleStage, LifecycleStageSpec>(
  LIFECYCLE_STAGE_SPECS.map((spec) => [spec.id, spec]),
);

export function isLifecycleStage(value: unknown): value is LifecycleStage {
  return typeof value === "string" && STAGE_BY_ID.has(value as LifecycleStage);
}

export function getLifecycleStageSpec(stage: LifecycleStage): LifecycleStageSpec {
  return STAGE_BY_ID.get(stage) ?? AUTO_STAGE_SPEC;
}

export function getSelectableRuleModules(manifest: Manifest): readonly RuleDoc[] {
  return manifest.rulesDocs.filter(
    (doc) =>
      (doc.group === "References" || doc.group === "Workflows") && doc.id !== CODING_STYLE_REF_ID,
  );
}

export function findCodingStyleDoc(manifest: Manifest): RuleDoc | null {
  return manifest.rulesDocs.find((doc) => doc.id === CODING_STYLE_REF_ID) ?? null;
}

export function resolveStageRuleDocs(
  manifest: Manifest,
  stage: LifecycleStage,
  customRuleRefs: readonly string[],
): readonly RuleDoc[] {
  if (stage === "auto") return [];
  const wantedIds = stage === "custom" ? customRuleRefs : getLifecycleStageSpec(stage).moduleIds;
  const byId = new Map(manifest.rulesDocs.map((doc) => [doc.id, doc]));
  const docs: RuleDoc[] = [];
  const seen = new Set<string>();
  for (const id of wantedIds) {
    if (seen.has(id) || id === CODING_STYLE_REF_ID) continue;
    const found = byId.get(id);
    if (found) {
      seen.add(id);
      docs.push(found);
    }
  }
  return docs;
}

export function resolveActiveRuleDocs(
  manifest: Manifest,
  effective: Pick<
    EffectiveSettings,
    "outputMode" | "wrapperOn" | "lifecycleStage" | "customRuleRefs" | "codingStyleOn"
  >,
): readonly RuleDoc[] {
  if (effective.outputMode === "task-only") return [];
  const docs = effective.wrapperOn
    ? [...resolveStageRuleDocs(manifest, effective.lifecycleStage, effective.customRuleRefs)]
    : [];
  const styleDoc = effective.codingStyleOn ? findCodingStyleDoc(manifest) : null;
  if (styleDoc) docs.push(styleDoc);
  return docs;
}

export function buildStageContextBlock(stage: LifecycleStage): string {
  const spec = getLifecycleStageSpec(stage);
  if (!spec.entryReconcile) return "";
  return [
    "## Stage Context",
    "",
    `- **Active stage:** ${spec.label}`,
    `- **Rehydrate prior state:** ${spec.entryReconcile}`,
    `- **Exit gate:** ${spec.exitHandoff}`,
  ].join("\n");
}

export function extractRootCoreInline(manifest: Manifest): string {
  const rootDoc = manifest.rulesDocs.find((doc) => doc.id === "prompts/ROOT.md");
  if (!rootDoc) return "";
  const withoutReadWhen = rootDoc.content.replace(/\n## Read When\b[\s\S]*$/, "");
  const withoutLoading = withoutReadWhen.replace(/\n## Loading\b[\s\S]*?(?=\n## Precedence\b)/, "");
  return withoutLoading.trim();
}
