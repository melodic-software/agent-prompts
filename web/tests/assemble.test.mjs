import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { buildAssembledPrompt, EMPTY_SESSION_OVERRIDES } from "../src/domain/assemble.ts";
import { resolveActiveRuleDocs, resolveStageRuleDocs } from "../src/domain/lifecycleStages.ts";
import {
  buildSourceFilesMap,
  createDefaultUniversalProfile,
  createGeneralSessionItem,
} from "../src/domain/sources.ts";
import { normalizeProfile } from "../src/state/storage.ts";
import { findPrompt, manifest } from "./support.mjs";

function assemble(
  item,
  {
    profile = createDefaultUniversalProfile(),
    overridesOn = false,
    overrides = {},
    paramValues = {},
    vocabDocs,
  } = {},
) {
  return buildAssembledPrompt({
    manifest,
    item,
    profile,
    overridesOn,
    sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, ...overrides },
    paramValues,
    vocabDocs,
  });
}

describe("prompt assembly", () => {
  test("never asks a strictly read-only task to deliver changes", () => {
    const readOnly = manifest.prompts.filter((p) =>
      /^Perform a strictly read-only\b/mu.test(p.promptMd ?? ""),
    );
    assert.ok(readOnly.length > 0);
    for (const item of readOnly) {
      const stale = { paramValues: { [item.slug]: { OUTPUT_MODE: "apply" } } };
      for (const { text } of [assemble(item), assemble(item, stale)]) {
        assert.match(text, /- `DELIVERY_MODE`: `read-only`/, item.slug);
        assert.doesNotMatch(text, /`OUTPUT_MODE`: `?apply/, item.slug);
      }
    }
  });

  test("substitutes backticked task parameters and preserves escaped CONDITIONS", () => {
    const item = findPrompt("ablate-agent-text");
    const out = assemble(item, {
      overridesOn: true,
      overrides: { outputMode: "inline" },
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
    const out = assemble(item, { overridesOn: true, overrides: { outputMode: "inline" } });

    assert.equal(item.primaryFile, "verbatim.md");
    assert.match(out.text, /## Overrides/);
    assert.match(out.text, /ASD-STE100/);
    assert.doesNotMatch(out.text, /\n## Task\n/);
  });

  test("emits Prompts base, adapter, task overlay, and SHA pin in Compact URLs mode", () => {
    const item = findPrompt("drain-repository-backlog");
    const out = assemble(item, {
      overridesOn: true,
      overrides: {
        outputMode: "compact",
        harness: "claude-code",
        refPin: "sha",
      },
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

    const autoOut = assemble(item, {
      overridesOn: true,
      overrides: {
        outputMode: "compact",
        harness: "auto",
      },
    });
    assert.match(
      autoOut.text,
      /also fetch `https:\/\/raw\.githubusercontent\.com\/.+\/tasks\/drain-repository-backlog\/harnesses\/<runtime-slug>\.md`/,
    );
  });

  test("includes adapter symmetrically in Inline mode and composes 80% STE voice", () => {
    const item = findPrompt("audit-dependencies");
    const out = assemble(item, {
      profile: {
        ...createDefaultUniversalProfile(),
        id: "custom-1",
        name: "Custom",
        builtin: false,
        deliveryMode: "read-only",
        body: "- Custom override bullet",
      },
      overridesOn: true,
      overrides: {
        outputMode: "inline",
        harness: "codex",
        voiceSteOn: true,
      },
    });

    assert.match(out.text, /## Harness adapter \(codex\)/);
    assert.match(out.text, /- `DELIVERY_MODE`: `read-only`/);
    assert.match(out.text, /- Custom override bullet/);
    assert.match(out.text, /ASD-STE100/);
  });

  test("supports local {{PARAM}} substitution and URL-only profile fallback", () => {
    const localItem = {
      ...createGeneralSessionItem(manifest),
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

    const out = assemble(localItem, {
      profile: {
        ...createDefaultUniversalProfile(),
        id: "url-only",
        name: "URL Profile",
        builtin: false,
        url: "https://example.com/overrides.md",
        body: "",
      },
      overridesOn: true,
      overrides: { outputMode: "inline" },
      paramValues: { "local-check": { SERVICE: "billing" } },
    });

    assert.match(out.text, /Inspect billing safely\./);
    assert.match(out.text, /https:\/\/example\.com\/overrides\.md/);
  });

  test("inserts parameter and scope values as written, including dollar signs", () => {
    const value = "$& $$ $' $`";
    const localItem = {
      ...createGeneralSessionItem(manifest),
      slug: "local-dollar",
      kind: "task",
      isLocal: true,
      promptMd: "Price {{AMOUNT}} now.",
      params: [
        { name: "AMOUNT", default: "", allowed: "", kind: "text", options: [], presets: [] },
      ],
    };
    const task = assemble(localItem, { paramValues: { "local-dollar": { AMOUNT: value } } });
    assert.ok(task.text.includes(`Price ${value} now.`));

    const general = assemble(createGeneralSessionItem(manifest), {
      overrides: { outputMode: "inline", scope: value },
    });
    assert.ok(general.text.includes(`- \`SCOPE\`: \`${value}\``));
  });

  test("compact mode prints one scope, and the task's own value wins", () => {
    const item = findPrompt("ablate-agent-text");
    const profile = { ...createDefaultUniversalProfile(), defaultScope: "src/billing/" };
    const scopeOf = (options) =>
      [...assemble(item, options).text.matchAll(/- `SCOPE`: `([^`]*)`/g)].map((match) => match[1]);
    const chosen = (SCOPE) => ({ [item.slug]: { SCOPE } });
    assert.deepEqual(scopeOf({}), []);
    assert.deepEqual(scopeOf({ profile }), ["src/billing/"]);
    assert.deepEqual(scopeOf({ profile, paramValues: chosen("current-repository") }), [
      "current-repository",
    ]);
    assert.deepEqual(scopeOf({ paramValues: chosen("docs/") }), ["docs/"]);
  });

  test("compact mode labels a local override as the task when universal rules are off", () => {
    const localItem = {
      ...createGeneralSessionItem(manifest),
      slug: "local-voice",
      kind: "task",
      slot: "Overrides / Standalone",
      isLocal: true,
      promptMd: "Write short sentences.",
      params: [],
    };
    const withRules = assemble(localItem);
    assert.match(withRules.text, /\n## Local override\n\nWrite short sentences\./);
    const standalone = assemble(localItem, { overrides: { wrapperOn: false } });
    assert.match(standalone.text, /\n## Task\n\nWrite short sentences\./);
    assert.match(standalone.text, /^## Overrides\n/);
  });

  test("exposes verbatim.md as primary source file on verbatim-only tasks and both files when prompt.md exists", () => {
    const verbatimOnly = findPrompt("apply-simplified-technical-english");
    const verbatimFiles = buildSourceFilesMap(manifest, verbatimOnly);
    assert.equal(verbatimOnly.primaryFile, "verbatim.md");
    assert.ok(verbatimFiles["verbatim.md"]);
    assert.equal(verbatimFiles["prompt.md"], undefined);

    const rethink = findPrompt("rethink-project");
    const rethinkFiles = buildSourceFilesMap(manifest, rethink);
    assert.equal(rethink.primaryFile, "prompt.md");
    assert.ok(rethinkFiles["prompt.md"]);
    assert.ok(rethinkFiles["verbatim.md"]);
  });

  test("preserves general-session brief and effective settings in task-only mode", () => {
    const general = createGeneralSessionItem(manifest);
    const out = assemble(general, {
      profile: {
        ...createDefaultUniversalProfile(),
        id: "audit-profile",
        name: "Audit",
        builtin: false,
        deliveryMode: "read-only",
        contextLoading: "exhaustive",
        defaultScope: "src/billing/",
      },
      overrides: {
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
    const out = assemble(item, {
      profile: {
        ...createDefaultUniversalProfile(),
        id: "strict-readonly",
        name: "Strict Read-Only",
        builtin: false,
        deliveryMode: "read-only",
      },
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

    const inlineOut = assemble(item, {
      profile: optInProfile,
      overridesOn: true,
      overrides: { outputMode: "inline" },
    });
    assert.match(inlineOut.text, /## Overrides/);
    assert.equal((inlineOut.text.match(/^## Overrides$/gm) ?? []).length, 1);
    assert.match(inlineOut.text, /Keep hooks under 3 seconds\./);

    const generalInlineOut = assemble(createGeneralSessionItem(manifest), {
      profile: optInProfile,
      overridesOn: true,
      overrides: { outputMode: "inline" },
    });
    assert.equal((generalInlineOut.text.match(/^## Overrides$/gm) ?? []).length, 1);
    assert.doesNotMatch(generalInlineOut.text, /## Overrides\s*\n+---\s*\n+## Overrides/);

    const universalGeneralOut = assemble(createGeneralSessionItem(manifest), {
      overrides: { outputMode: "inline" },
    });
    assert.equal((universalGeneralOut.text.match(/^## Overrides$/gm) ?? []).length, 0);

    const compactOut = assemble(item, {
      profile: optInProfile,
      overridesOn: true,
      overrides: { outputMode: "compact" },
    });
    assert.match(
      compactOut.text,
      /- Profile overrides: https:\/\/example\.org\/agent-prompt-overrides\.md/,
    );
    assert.doesNotMatch(compactOut.text, /Keep hooks under 3 seconds\./);
  });

  test("honors General session EMPTY_TASK_MODE across apply-to-session, omit, and audit-repo", () => {
    const general = createGeneralSessionItem(manifest);

    const defaultOut = assemble(general);
    assert.match(
      defaultOut.text,
      /## Task\n\nApply these operating rules to the active work in this session/,
    );

    const omitOut = assemble(general, {
      paramValues: { [general.slug]: { EMPTY_TASK_MODE: "omit" } },
    });
    assert.doesNotMatch(omitOut.text, /\n## Task\n/);

    const auditCompactOut = assemble(general, {
      overrides: { outputMode: "compact" },
      paramValues: { [general.slug]: { EMPTY_TASK_MODE: "audit-repo" } },
    });
    assert.match(auditCompactOut.text, /## Task\n\nRun a read-only, impact-ranked audit/);
    assert.doesNotMatch(auditCompactOut.text, /EMPTY_TASK_MODE/);

    const briefWinsOut = assemble(general, {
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

    const inlineOut = assemble(item, {
      overrides: {
        outputMode: "inline",
        vocabs: ["typography"],
      },
      vocabDocs: [typography],
    });
    const taskPos = inlineOut.text.indexOf("## Task");
    const vocabPos = inlineOut.text.indexOf("## Domain Vocabulary");
    assert.ok(taskPos >= 0 && vocabPos > taskPos, "Domain Vocabulary should follow ## Task");
    assert.match(inlineOut.text, /### Typography\n\n#### Letterform Anatomy/);

    const compactOut = assemble(item, {
      overrides: {
        outputMode: "compact",
        refPin: "sha",
        vocabs: ["typography", "local-billing"],
      },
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

    const inheritedInline = assemble(item, {
      profile: profileWithVocab,
      overrides: { outputMode: "inline" },
    });
    assert.deepEqual(inheritedInline.effective.vocabSlugs, ["typography"]);
    assert.match(inheritedInline.text, /## Domain Vocabulary/);

    const clearedOverride = assemble(item, {
      profile: profileWithVocab,
      overrides: { vocabs: [] },
    });
    assert.equal(clearedOverride.effective.isModifiedFromProfile, true);
    assert.doesNotMatch(clearedOverride.text, /## Domain Vocabulary/);

    const taskOnlyInherited = assemble(item, {
      profile: profileWithVocab,
      overrides: { outputMode: "task-only" },
    });
    assert.doesNotMatch(taskOnlyInherited.text, /## Domain Vocabulary/);

    const taskOnlyExplicit = assemble(item, {
      profile: profileWithVocab,
      overrides: {
        outputMode: "task-only",
        vocabs: ["typography"],
      },
    });
    assert.match(taskOnlyExplicit.text, /## Domain Vocabulary/);
    assert.match(taskOnlyExplicit.text, /### Typography/);

    const taskOnlyProfile = {
      ...profileWithVocab,
      outputMode: "task-only",
    };
    const taskOnlyDefault = assemble(item, { profile: taskOnlyProfile });
    assert.equal(taskOnlyDefault.effective.isModifiedFromProfile, false);
    assert.doesNotMatch(taskOnlyDefault.text, /## Domain Vocabulary/);

    const taskOnlyIncludeAnyway = assemble(item, {
      profile: taskOnlyProfile,
      overrides: { vocabs: ["typography"] },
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
    const audit = assemble(findPrompt("audit-dependencies"));
    assert.match(audit.text, /- `DELIVERY_MODE`: `read-only`/);
    assert.equal(audit.effective.isModifiedFromProfile, false);
    assert.doesNotMatch(audit.text, /CONTEXT_LOADING/);

    const applied = assemble(findPrompt("audit-dependencies"), {
      paramValues: { "audit-dependencies": { OUTPUT_MODE: "apply" } },
    });
    assert.match(applied.text, /- `DELIVERY_MODE`: `ask-before-merge`/);
    assert.match(applied.text, /- `DELIVERY_MODE`: `ask-before-merge` \(`end-to-end` = /);

    const editing = assemble(findPrompt("tighten-copywriting"));
    assert.match(editing.text, /- `DELIVERY_MODE`: `ask-before-merge`/);

    const picked = assemble(findPrompt("audit-dependencies"), {
      overrides: { deliveryMode: "ask-before-commit" },
    });
    assert.match(picked.text, /- `DELIVERY_MODE`: `ask-before-commit`/);

    const exhaustive = assemble(findPrompt("audit-dependencies"), {
      overrides: { contextLoading: "exhaustive" },
    });
    assert.match(exhaustive.text, /- `CONTEXT_LOADING`: `exhaustive`/);

    const planOnly = assemble(findPrompt("run-auditable-program"), {
      paramValues: { "run-auditable-program": { OUTPUT_MODE: "plan-only" } },
    });
    assert.equal(planOnly.effective.deliveryMode, "read-only");
    assert.equal(planOnly.effective.deliverySource, "task output mode");
    assert.match(planOnly.text, /- `DELIVERY_MODE`: `read-only`/);

    const planThenExecute = assemble(findPrompt("run-auditable-program"));
    assert.equal(planThenExecute.effective.deliveryMode, "ask-before-merge");
  });

  test("defaults universal profile to Compact URLs with Auto router", () => {
    const profile = createDefaultUniversalProfile();
    assert.equal(profile.outputMode, "compact");
    assert.equal(profile.lifecycleStage, "auto");

    const out = assemble(createGeneralSessionItem(manifest), { profile });
    assert.equal(out.effective.outputMode, "compact");
    assert.match(out.text, /- Rules: .*\/prompts\/ROOT\.md/);
    assert.doesNotMatch(out.text, /- Stage module:/);
    assert.doesNotMatch(out.text, /## Stage Context/);
  });

  test("emits stage modules and Stage Context in Compact URLs mode", () => {
    const out = assemble(createGeneralSessionItem(manifest), {
      overrides: {
        outputMode: "compact",
        lifecycleStage: "design",
      },
    });
    assert.match(out.text, /- Stage module: .*\/prompts\/references\/architecture-and-design\.md/);
    assert.match(out.text, /- Stage module: .*\/prompts\/references\/code-craft\.md/);
    assert.match(out.text, /## Stage Context/);
    assert.match(out.text, /Stage 2: Design/);
    assert.match(out.text, /Rehydrate prior state:/);
    assert.match(out.text, /Done when:/);
  });

  test("preserves delivery and context-loading contracts in staged Inline output", () => {
    const out = assemble(createGeneralSessionItem(manifest), {
      overrides: {
        outputMode: "inline",
        lifecycleStage: "implement",
        deliveryMode: "ask-before-commit",
        contextLoading: "exhaustive",
      },
    });
    assert.match(out.text, /# Operating Rules/);
    assert.doesNotMatch(out.text, /## Read When/);
    const standaloneModes = /`DELIVERY_MODE`: `[^`]+` (\(.+\))/.exec(
      manifest.composerStarters.standalone.content,
    )?.[1];
    assert.ok(standaloneModes, "Expected the delivery modes in the standalone starter");
    assert.ok(out.text.includes(`- \`DELIVERY_MODE\`: \`ask-before-commit\` ${standaloneModes}`));
    assert.match(out.text, /- `CONTEXT_LOADING`: `exhaustive` \(/);
    assert.match(out.text, /# Code Craft/);
    assert.match(out.text, /# Execution and Safety/);
    assert.match(out.text, /# Verification and Quality/);
    assert.match(out.text, /Stage 3: Implement/);
  });

  test("a value that looks like a placeholder is kept as typed", () => {
    const item = {
      ...createGeneralSessionItem(manifest),
      slug: "local-placeholders",
      kind: "task",
      isLocal: true,
      promptMd: "{{A}} {{B}} {{C}}\n\n## Parameters\n\n- `A`: `x`",
      params: ["A", "B"].map((name) => ({ name, default: "", allowed: "value" })),
    };
    const paramValues = { [item.slug]: { A: "{{B}}", B: "two" } };
    const { text } = assemble(item, { paramValues });
    assert.match(text, /\{\{B\}\} two \{\{C\}\}/);
    assert.match(text, /- `A`: `\{\{B\}\}`/);
  });

  test("inline mode keeps a profile's link beside its own text", () => {
    const profile = {
      ...createDefaultUniversalProfile(),
      url: "https://example.com/rules.md",
      body: "- Own rule",
      outputMode: "inline",
    };
    const textOf = (extra) =>
      assemble(createGeneralSessionItem(manifest), {
        overridesOn: true,
        profile: { ...profile, ...extra },
      }).text;
    assert.match(textOf({}), /- Own rule[\s\S]*https:\/\/example\.com\/rules\.md/);
    assert.doesNotMatch(textOf({ optInDeploy: true }), /example\.com/);
  });

  test("composes Custom rule modules without Stage Context in Inline mode", () => {
    const out = assemble(createGeneralSessionItem(manifest), {
      overrides: {
        outputMode: "inline",
        lifecycleStage: "custom",
        customRuleRefs: ["prompts/references/code-craft.md"],
      },
    });
    assert.match(out.text, /# Code Craft/);
    assert.doesNotMatch(out.text, /# Execution and Safety/);
    assert.doesNotMatch(out.text, /## Stage Context/);
  });

  test("suppresses stage modules and Stage Context when wrapperOn is false", () => {
    const out = assemble(createGeneralSessionItem(manifest), {
      overrides: {
        outputMode: "compact",
        wrapperOn: false,
        lifecycleStage: "implement",
      },
    });
    assert.doesNotMatch(out.text, /- Stage module:/);
    assert.doesNotMatch(out.text, /## Stage Context/);
  });

  test("exposes active rule docs in Source files except in task-only mode", () => {
    const general = createGeneralSessionItem(manifest);
    const stageDocs = resolveStageRuleDocs(manifest, "implement", []);
    const sourceFiles = buildSourceFilesMap(manifest, general, [], stageDocs);
    assert.ok(sourceFiles["references/code-craft.md"]);

    const taskOnlyActive = resolveActiveRuleDocs(manifest, {
      outputMode: "task-only",
      wrapperOn: true,
      lifecycleStage: "implement",
      customRuleRefs: [],
    });
    assert.deepEqual(taskOnlyActive, []);

    const taskOnlyOut = assemble(general, {
      overrides: {
        outputMode: "task-only",
        lifecycleStage: "implement",
      },
    });
    assert.match(taskOnlyOut.text, /Stage 3: Implement/);
  });

  test("detects session modification across lifecycleStage and customRuleRefs", () => {
    const general = createGeneralSessionItem(manifest);
    const byStage = assemble(general, { overrides: { lifecycleStage: "verify" } });
    assert.equal(byStage.effective.isModifiedFromProfile, true);

    const byCustom = assemble(general, {
      overrides: {
        customRuleRefs: ["prompts/references/code-craft.md"],
      },
    });
    assert.equal(byCustom.effective.isModifiedFromProfile, true);
  });

  test("migrates legacy profiles lacking lifecycleStage/customRuleRefs and strips retired codingStyleOn", () => {
    const migrated = normalizeProfile({
      id: "legacy",
      name: "Legacy",
      outputMode: "inline",
      codingStyleOn: true,
    });
    assert.equal(migrated.outputMode, "inline");
    assert.equal(migrated.lifecycleStage, "auto");
    assert.deepEqual(migrated.customRuleRefs, []);
    assert.equal(Object.hasOwn(migrated, "codingStyleOn"), false);
  });
});
