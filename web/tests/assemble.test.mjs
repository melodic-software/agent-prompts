import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { buildAssembledPrompt, EMPTY_SESSION_OVERRIDES } from "../src/domain/assemble.ts";
import {
  findCodingStyleDoc,
  resolveActiveRuleDocs,
  resolveStageRuleDocs,
} from "../src/domain/lifecycleStages.ts";
import {
  buildSourceFilesMap,
  createDefaultUniversalProfile,
  createGeneralSessionItem,
} from "../src/domain/sources.ts";
import { normalizeProfile } from "../src/state/storage.ts";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const manifestPath = path.resolve(testDir, "../src/generated/manifest.json");
const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));

function findPrompt(slug) {
  const found = manifest.prompts.find((p) => p.slug === slug);
  assert.ok(found, `Expected prompt ${slug} in generated manifest`);
  return found;
}

describe("prompt assembly", () => {
  test("substitutes backticked task parameters and preserves escaped CONDITIONS", () => {
    const item = findPrompt("ablate-agent-text");
    const out = buildAssembledPrompt({
      manifest,
      item,
      profile: createDefaultUniversalProfile(),
      overridesOn: true,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "inline" },
      paramValues: {
        "ablate-agent-text": {
          OUTPUT_MODE: "apply",
          REPLICATES: "5",
        },
      },
    });

    assert.match(out.text, /- `OUTPUT_MODE`: `apply`/);
    assert.match(out.text, /- `REPLICATES`: `5`/);
    assert.match(
      out.text,
      /A: full current instructions\/skills \| B: domain-only instructions \| C: minimal root instructions only/,
    );
  });

  test("routes Overrides/Standalone verbatim tasks into ## Overrides instead of ## Task", () => {
    const item = findPrompt("apply-simplified-technical-english");
    const out = buildAssembledPrompt({
      manifest,
      item,
      profile: createDefaultUniversalProfile(),
      overridesOn: true,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "inline" },
      paramValues: {},
    });

    assert.equal(item.primaryFile, "verbatim.md");
    assert.match(out.text, /## Overrides/);
    assert.match(out.text, /ASD-STE100/);
    assert.doesNotMatch(out.text, /\n## Task\n/);
  });

  test("emits Prompts base, adapter, task overlay, and SHA pin in Compact URLs mode", () => {
    const item = findPrompt("drain-repository-backlog");
    const out = buildAssembledPrompt({
      manifest,
      item,
      profile: createDefaultUniversalProfile(),
      overridesOn: true,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "compact",
        harness: "claude-code",
        refPin: "sha",
      },
      paramValues: {},
    });

    assert.match(
      out.text,
      new RegExp(
        `- Prompts base: \`https://raw\\.githubusercontent\\.com/.+/${manifest.headSha}/prompts\``,
      ),
    );
    assert.match(out.text, /adapters\/claude-code\.md/);
    assert.match(out.text, /tasks\/drain-repository-backlog\/harnesses\/claude-code\.md/);
    assert.match(out.text, /- `DELIVERY_MODE`: `end-to-end`/);

    const autoOut = buildAssembledPrompt({
      manifest,
      item,
      profile: createDefaultUniversalProfile(),
      overridesOn: true,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "compact",
        harness: "auto",
      },
      paramValues: {},
    });
    assert.match(
      autoOut.text,
      /also fetch `https:\/\/raw\.githubusercontent\.com\/.+\/tasks\/drain-repository-backlog\/harnesses\/<runtime-slug>\.md`/,
    );
  });

  test("includes adapter symmetrically in Inline mode and composes 80% STE voice", () => {
    const item = findPrompt("audit-dependencies");
    const out = buildAssembledPrompt({
      manifest,
      item,
      profile: {
        ...createDefaultUniversalProfile(),
        id: "custom-1",
        name: "Custom",
        builtin: false,
        deliveryMode: "read-only",
        body: "- Custom override bullet",
      },
      overridesOn: true,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "inline",
        harness: "codex",
        voiceSteOn: true,
      },
      paramValues: {},
    });

    assert.match(out.text, /## Harness adapter \(codex\)/);
    assert.match(out.text, /- `DELIVERY_MODE`: `read-only`/);
    assert.match(out.text, /- Custom override bullet/);
    assert.match(out.text, /ASD-STE100/);
  });

  test("supports local {{PARAM}} substitution and URL-only profile fallback", () => {
    const localItem = {
      ...createGeneralSessionItem(manifest.headSha),
      slug: "local-check",
      kind: "task",
      slot: "Task",
      isLocal: true,
      promptMd: "Inspect {{SERVICE}} safely.",
      params: [
        {
          name: "SERVICE",
          default: "api",
          allowed: "name",
          kind: "text",
          options: [],
          presets: [],
        },
      ],
    };

    const out = buildAssembledPrompt({
      manifest,
      item: localItem,
      profile: {
        ...createDefaultUniversalProfile(),
        id: "url-only",
        name: "URL Profile",
        builtin: false,
        url: "https://example.com/overrides.md",
        body: "",
      },
      overridesOn: true,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "inline" },
      paramValues: { "local-check": { SERVICE: "billing" } },
    });

    assert.match(out.text, /Inspect billing safely\./);
    assert.match(out.text, /https:\/\/example\.com\/overrides\.md/);
  });

  test("exposes verbatim.md as primary source file on verbatim-only tasks", () => {
    const item = findPrompt("rethink-project");
    const files = buildSourceFilesMap(manifest, item);
    assert.equal(item.primaryFile, "verbatim.md");
    assert.ok(files["verbatim.md"]);
    assert.equal(files["prompt.md"], undefined);
  });

  test("preserves general-session brief and effective settings in task-only mode", () => {
    const general = createGeneralSessionItem(manifest.headSha);
    const out = buildAssembledPrompt({
      manifest,
      item: general,
      profile: {
        ...createDefaultUniversalProfile(),
        id: "audit-profile",
        name: "Audit",
        builtin: false,
        deliveryMode: "read-only",
        contextLoading: "exhaustive",
        defaultScope: "src/billing/",
      },
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "task-only",
      },
      paramValues: {
        [general.slug]: { TASK_BRIEF: "Audit invoice reconciliation invariants." },
      },
    });

    assert.match(out.text, /- `DELIVERY_MODE`: `read-only`/);
    assert.match(out.text, /- `CONTEXT_LOADING`: `exhaustive`/);
    assert.match(out.text, /- `SCOPE`: `src\/billing\/`/);
    assert.match(out.text, /## Task\n\nAudit invoice reconciliation invariants\./);
  });

  test("honors explicit DELIVERY_MODE parameter matching task default over custom profile default", () => {
    const item = findPrompt("drain-repository-backlog");
    const out = buildAssembledPrompt({
      manifest,
      item,
      profile: {
        ...createDefaultUniversalProfile(),
        id: "strict-readonly",
        name: "Strict Read-Only",
        builtin: false,
        deliveryMode: "read-only",
      },
      overridesOn: false,
      sessionOverrides: EMPTY_SESSION_OVERRIDES,
      paramValues: {
        "drain-repository-backlog": { DELIVERY_MODE: "end-to-end" },
      },
    });

    assert.equal(out.effective.deliveryMode, "end-to-end");
    assert.equal(out.effective.deliverySource, "task parameter");
    assert.match(out.text, /- `DELIVERY_MODE`: `end-to-end`/);
  });

  test("embeds fetched opt-in org overrides inline and references URL in compact mode", () => {
    const item = findPrompt("ablate-agent-text");
    const optInProfile = {
      ...createDefaultUniversalProfile(),
      id: "deploy-org-opt-in",
      name: "Example Org (opt-in)",
      builtin: false,
      optInDeploy: true,
      url: "https://example.org/agent-prompt-overrides.md",
      body: "# Org Overrides\n\n- Keep hooks under 3 seconds.",
    };

    const inlineOut = buildAssembledPrompt({
      manifest,
      item,
      profile: optInProfile,
      overridesOn: true,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "inline" },
      paramValues: {},
    });
    assert.match(inlineOut.text, /## Overrides/);
    assert.equal((inlineOut.text.match(/^## Overrides$/gm) ?? []).length, 1);
    assert.match(inlineOut.text, /Keep hooks under 3 seconds\./);

    const generalInlineOut = buildAssembledPrompt({
      manifest,
      item: createGeneralSessionItem(manifest.headSha),
      profile: optInProfile,
      overridesOn: true,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "inline" },
      paramValues: {},
    });
    assert.equal((generalInlineOut.text.match(/^## Overrides$/gm) ?? []).length, 1);
    assert.doesNotMatch(generalInlineOut.text, /## Overrides\s*\n+---\s*\n+## Overrides/);

    const universalGeneralOut = buildAssembledPrompt({
      manifest,
      item: createGeneralSessionItem(manifest.headSha),
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "inline" },
      paramValues: {},
    });
    assert.equal((universalGeneralOut.text.match(/^## Overrides$/gm) ?? []).length, 0);

    const compactOut = buildAssembledPrompt({
      manifest,
      item,
      profile: optInProfile,
      overridesOn: true,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "compact" },
      paramValues: {},
    });
    assert.match(
      compactOut.text,
      /- Profile overrides: https:\/\/example\.org\/agent-prompt-overrides\.md/,
    );
    assert.doesNotMatch(compactOut.text, /Keep hooks under 3 seconds\./);
  });

  test("honors General session EMPTY_TASK_MODE across apply-to-session, omit, and audit-repo", () => {
    const general = createGeneralSessionItem(manifest.headSha);
    const profile = createDefaultUniversalProfile();

    const defaultOut = buildAssembledPrompt({
      manifest,
      item: general,
      profile,
      overridesOn: false,
      sessionOverrides: EMPTY_SESSION_OVERRIDES,
      paramValues: {},
    });
    assert.match(
      defaultOut.text,
      /## Task\n\nApply these operating rules to the active work in this session/,
    );

    const omitOut = buildAssembledPrompt({
      manifest,
      item: general,
      profile,
      overridesOn: false,
      sessionOverrides: EMPTY_SESSION_OVERRIDES,
      paramValues: { [general.slug]: { EMPTY_TASK_MODE: "omit" } },
    });
    assert.doesNotMatch(omitOut.text, /\n## Task\n/);

    const auditCompactOut = buildAssembledPrompt({
      manifest,
      item: general,
      profile,
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "compact" },
      paramValues: { [general.slug]: { EMPTY_TASK_MODE: "audit-repo" } },
    });
    assert.match(auditCompactOut.text, /## Task\n\nRun a read-only, impact-ranked audit/);
    assert.doesNotMatch(auditCompactOut.text, /EMPTY_TASK_MODE/);

    const briefWinsOut = buildAssembledPrompt({
      manifest,
      item: general,
      profile,
      overridesOn: false,
      sessionOverrides: EMPTY_SESSION_OVERRIDES,
      paramValues: {
        [general.slug]: { EMPTY_TASK_MODE: "omit", TASK_BRIEF: "Review auth middleware." },
      },
    });
    assert.match(briefWinsOut.text, /## Task\n\nReview auth middleware\./);
  });

  test("composes attached vocabularies in Inline, Compact URLs (repo + local), and Task only modes", () => {
    const item = findPrompt("ablate-agent-text");
    const typography = manifest.vocabularies.find((v) => v.slug === "typography");
    assert.ok(typography);
    const localVocab = {
      id: "local-billing",
      slug: "local-billing",
      title: "Billing Domain",
      path: "",
      cluster: "Custom",
      summary: "Ledger",
      headings: ["Ledger"],
      termCount: 1,
      lines: 4,
      bytes: 50,
      updatedAt: "2026-12-20",
      content: "# Billing Domain\n\n## Ledger\n\n- Double-entry posting",
      isLocal: true,
    };

    const inlineOut = buildAssembledPrompt({
      manifest,
      item,
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "inline",
        vocabs: ["typography"],
      },
      paramValues: {},
      vocabDocs: [typography],
    });
    const taskPos = inlineOut.text.indexOf("## Task");
    const vocabPos = inlineOut.text.indexOf("## Domain Vocabulary");
    assert.ok(taskPos >= 0 && vocabPos > taskPos, "Domain Vocabulary should follow ## Task");
    assert.match(inlineOut.text, /### Typography\n\n#### Type Anatomy and Classification/);

    const compactOut = buildAssembledPrompt({
      manifest,
      item,
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "compact",
        refPin: "sha",
        vocabs: ["typography", "local-billing"],
      },
      paramValues: {},
      vocabDocs: [typography, localVocab],
    });
    assert.match(
      compactOut.text,
      new RegExp(
        `- Vocabulary: https://raw\\.githubusercontent\\.com/.+/${manifest.headSha}/prompts/vocabulary/design/typography\\.md`,
      ),
    );
    assert.match(compactOut.text, /## Domain Vocabulary \(Local\)/);
    assert.match(compactOut.text, /### Billing Domain\n\n#### Ledger/);

    const profileWithVocab = {
      ...createDefaultUniversalProfile(),
      id: "frontend",
      name: "Frontend",
      builtin: false,
      defaultVocabs: ["typography"],
    };

    const inheritedInline = buildAssembledPrompt({
      manifest,
      item,
      profile: profileWithVocab,
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "inline" },
      paramValues: {},
    });
    assert.deepEqual(inheritedInline.effective.vocabSlugs, ["typography"]);
    assert.match(inheritedInline.text, /## Domain Vocabulary/);

    const clearedOverride = buildAssembledPrompt({
      manifest,
      item,
      profile: profileWithVocab,
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, vocabs: [] },
      paramValues: {},
    });
    assert.equal(clearedOverride.effective.isModifiedFromProfile, true);
    assert.doesNotMatch(clearedOverride.text, /## Domain Vocabulary/);

    const taskOnlyInherited = buildAssembledPrompt({
      manifest,
      item,
      profile: profileWithVocab,
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "task-only" },
      paramValues: {},
    });
    assert.doesNotMatch(taskOnlyInherited.text, /## Domain Vocabulary/);

    const taskOnlyExplicit = buildAssembledPrompt({
      manifest,
      item,
      profile: profileWithVocab,
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "task-only",
        vocabs: ["typography"],
      },
      paramValues: {},
    });
    assert.match(taskOnlyExplicit.text, /## Domain Vocabulary/);
    assert.match(taskOnlyExplicit.text, /### Typography/);

    const taskOnlyProfile = {
      ...profileWithVocab,
      outputMode: "task-only",
    };
    const taskOnlyDefault = buildAssembledPrompt({
      manifest,
      item,
      profile: taskOnlyProfile,
      overridesOn: false,
      sessionOverrides: EMPTY_SESSION_OVERRIDES,
      paramValues: {},
    });
    assert.equal(taskOnlyDefault.effective.isModifiedFromProfile, false);
    assert.doesNotMatch(taskOnlyDefault.text, /## Domain Vocabulary/);

    const taskOnlyIncludeAnyway = buildAssembledPrompt({
      manifest,
      item,
      profile: taskOnlyProfile,
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, vocabs: ["typography"] },
      paramValues: {},
    });
    assert.equal(taskOnlyIncludeAnyway.effective.isModifiedFromProfile, true);
    assert.match(taskOnlyIncludeAnyway.text, /## Domain Vocabulary/);

    const sourceFiles = buildSourceFilesMap(manifest, item, [typography, localVocab]);
    assert.ok(sourceFiles["vocabulary/design/typography.md"]);
    assert.equal(
      sourceFiles["vocabulary/design/typography.md"]?.path,
      "prompts/vocabulary/design/typography.md",
    );
    assert.ok(sourceFiles["local-vocab/local-billing.md"]);
    assert.equal(sourceFiles["local-vocab/local-billing.md"]?.path, null);
  });

  test("prints a read-only delivery mode for read-only tasks and keeps the approval mode on editing tasks", () => {
    const build = (slug, paramValues = {}, overrides = {}) =>
      buildAssembledPrompt({
        manifest,
        item: findPrompt(slug),
        profile: createDefaultUniversalProfile(),
        overridesOn: false,
        sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, ...overrides },
        paramValues,
      });

    const audit = build("audit-dependencies");
    assert.match(audit.text, /- `DELIVERY_MODE`: `read-only`/);
    assert.equal(audit.effective.isModifiedFromProfile, false);
    assert.doesNotMatch(audit.text, /CONTEXT_LOADING/);

    const applied = build("audit-dependencies", { "audit-dependencies": { OUTPUT_MODE: "apply" } });
    assert.match(applied.text, /- `DELIVERY_MODE`: `ask-before-merge`/);

    const editing = build("tighten-copywriting");
    assert.match(editing.text, /- `DELIVERY_MODE`: `ask-before-merge`/);

    const picked = build("audit-dependencies", {}, { deliveryMode: "ask-before-commit" });
    assert.match(picked.text, /- `DELIVERY_MODE`: `ask-before-commit`/);

    const exhaustive = build("audit-dependencies", {}, { contextLoading: "exhaustive" });
    assert.match(exhaustive.text, /- `CONTEXT_LOADING`: `exhaustive`/);
  });

  test("defaults universal profile to Compact URLs with Auto router and coding style off", () => {
    const profile = createDefaultUniversalProfile();
    assert.equal(profile.outputMode, "compact");
    assert.equal(profile.lifecycleStage, "auto");
    assert.equal(profile.codingStyleOn, false);

    const out = buildAssembledPrompt({
      manifest,
      item: createGeneralSessionItem(manifest.headSha),
      profile,
      overridesOn: false,
      sessionOverrides: EMPTY_SESSION_OVERRIDES,
      paramValues: {},
    });
    assert.equal(out.effective.outputMode, "compact");
    assert.match(out.text, /- Rules: .*\/prompts\/ROOT\.md/);
    assert.doesNotMatch(out.text, /- Stage module:/);
    assert.doesNotMatch(out.text, /## Stage Context/);
    assert.doesNotMatch(out.text, /coding-style\.md/);
  });

  test("emits stage modules, Stage Context, and opt-in coding style URL in Compact URLs mode", () => {
    const out = buildAssembledPrompt({
      manifest,
      item: createGeneralSessionItem(manifest.headSha),
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "compact",
        lifecycleStage: "design",
        codingStyleOn: true,
      },
      paramValues: {},
    });
    assert.match(out.text, /- Stage module: .*\/prompts\/references\/architecture-and-design\.md/);
    assert.match(out.text, /- Stage module: .*\/prompts\/references\/code-craft\.md/);
    assert.match(out.text, /- Coding style override: .*\/prompts\/references\/coding-style\.md/);
    assert.match(out.text, /## Stage Context/);
    assert.match(out.text, /Stage 2: Design/);
    assert.match(out.text, /Rehydrate prior state:/);
    assert.match(out.text, /Done when:/);
  });

  test("preserves delivery and context-loading contracts in staged Inline output", () => {
    const out = buildAssembledPrompt({
      manifest,
      item: createGeneralSessionItem(manifest.headSha),
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "inline",
        lifecycleStage: "implement",
        deliveryMode: "ask-before-commit",
        contextLoading: "exhaustive",
        codingStyleOn: true,
      },
      paramValues: {},
    });
    assert.match(out.text, /# Operating Rules/);
    assert.doesNotMatch(out.text, /## Read When/);
    assert.match(out.text, /`ask-before-commit` = verify locally then ask before commit\/push\/PR/);
    assert.match(out.text, /`exhaustive` = enumerate and read 100% of scoped files verbatim/);
    assert.match(out.text, /# Code Craft/);
    assert.match(out.text, /# Execution and Safety/);
    assert.match(out.text, /# Verification and Quality/);
    assert.match(out.text, /## Overrides\n\n# Coding Style Defaults/);
    assert.match(out.text, /Stage 3: Implement/);
  });

  test("composes Custom rule modules without Stage Context in Inline mode", () => {
    const out = buildAssembledPrompt({
      manifest,
      item: createGeneralSessionItem(manifest.headSha),
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "inline",
        lifecycleStage: "custom",
        customRuleRefs: ["prompts/references/code-craft.md"],
      },
      paramValues: {},
    });
    assert.match(out.text, /# Code Craft/);
    assert.doesNotMatch(out.text, /# Execution and Safety/);
    assert.doesNotMatch(out.text, /## Stage Context/);
  });

  test("suppresses stage modules and Stage Context when wrapperOn is false", () => {
    const out = buildAssembledPrompt({
      manifest,
      item: createGeneralSessionItem(manifest.headSha),
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "compact",
        wrapperOn: false,
        lifecycleStage: "implement",
      },
      paramValues: {},
    });
    assert.doesNotMatch(out.text, /- Stage module:/);
    assert.doesNotMatch(out.text, /## Stage Context/);
  });

  test("exposes active rule docs in Source files except in task-only mode", () => {
    const general = createGeneralSessionItem(manifest.headSha);
    const stageDocs = resolveStageRuleDocs(manifest, "implement", []);
    const styleDoc = findCodingStyleDoc(manifest);
    assert.ok(styleDoc);
    const sourceFiles = buildSourceFilesMap(manifest, general, [], [...stageDocs, styleDoc]);
    assert.ok(sourceFiles["references/code-craft.md"]);
    assert.ok(sourceFiles["references/coding-style.md"]);

    const taskOnlyActive = resolveActiveRuleDocs(manifest, {
      outputMode: "task-only",
      wrapperOn: true,
      lifecycleStage: "implement",
      customRuleRefs: [],
      codingStyleOn: true,
    });
    assert.deepEqual(taskOnlyActive, []);

    const taskOnlyOut = buildAssembledPrompt({
      manifest,
      item: general,
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "task-only",
        lifecycleStage: "implement",
        codingStyleOn: true,
      },
      paramValues: {},
    });
    assert.match(taskOnlyOut.text, /Stage 3: Implement/);
    assert.doesNotMatch(taskOnlyOut.text, /# Coding Style Defaults/);
  });

  test("detects session modification across lifecycleStage, customRuleRefs, and codingStyleOn", () => {
    const general = createGeneralSessionItem(manifest.headSha);
    const profile = createDefaultUniversalProfile();
    const byStage = buildAssembledPrompt({
      manifest,
      item: general,
      profile,
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, lifecycleStage: "verify" },
      paramValues: {},
    });
    assert.equal(byStage.effective.isModifiedFromProfile, true);

    const byCustom = buildAssembledPrompt({
      manifest,
      item: general,
      profile,
      overridesOn: false,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        customRuleRefs: ["prompts/references/code-craft.md"],
      },
      paramValues: {},
    });
    assert.equal(byCustom.effective.isModifiedFromProfile, true);

    const byStyle = buildAssembledPrompt({
      manifest,
      item: general,
      profile,
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, codingStyleOn: true },
      paramValues: {},
    });
    assert.equal(byStyle.effective.isModifiedFromProfile, true);
  });

  test("migrates legacy profiles lacking lifecycleStage, customRuleRefs, and codingStyleOn", () => {
    const migrated = normalizeProfile({ id: "legacy", name: "Legacy", outputMode: "inline" });
    assert.equal(migrated.outputMode, "inline");
    assert.equal(migrated.lifecycleStage, "auto");
    assert.deepEqual(migrated.customRuleRefs, []);
    assert.equal(migrated.codingStyleOn, false);
  });
});
