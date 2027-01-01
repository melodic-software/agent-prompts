import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { loadManifestFromRepo } from "../../web/scripts/build-manifest.mjs";
import { buildAssembledPrompt, EMPTY_SESSION_OVERRIDES } from "../../web/src/domain/assemble.ts";
import { composeCombinedCards } from "../../web/src/domain/cards.ts";
import {
  createDefaultUniversalProfile,
  createGeneralSessionItem,
  rawBaseUrl,
} from "../../web/src/domain/sources.ts";
import { inForm, writeLists } from "../../web/src/domain/vocabForm.ts";
import { LEGACY_VOCAB_SLUG_ALIASES, resolveVocabDocs } from "../../web/src/domain/vocabulary.ts";
import { EXIT_ERROR, EXIT_OK, EXIT_USAGE } from "../src/constants.ts";
import { main } from "../src/main.ts";

const testDir = path.dirname(fileURLToPath(import.meta.url));
const cliDir = path.resolve(testDir, "..");
const repoDir = path.resolve(cliDir, "..");
const binPath = path.join(cliDir, "bin", "agent-prompts.mjs");
const sharedManifest = loadManifestFromRepo(repoDir, { includeGitDates: false });

function runCli(argv, options = {}) {
  let stdout = "";
  let stderr = "";
  const code = main(argv, {
    cwd: options.cwd ?? repoDir,
    writeStdout: (chunk) => {
      stdout += chunk;
    },
    writeStderr: (chunk) => {
      stderr += chunk;
    },
    loadCatalog: options.loadCatalog ?? (() => sharedManifest),
  });
  return { code, stdout, stderr };
}

function runBin(argv, cwd = repoDir, env = process.env) {
  const { status, stdout, stderr } = spawnSync(process.execPath, [binPath, ...argv], {
    cwd,
    env,
    encoding: "utf8",
  });
  return { code: status, stdout, stderr };
}

function copyFixtureRepo(tmpRepo) {
  for (const dir of ["prompts", "adapters", "starters", "tasks", "guides"]) {
    fs.cpSync(path.join(repoDir, dir), path.join(tmpRepo, dir), { recursive: true });
  }
}

function pickFirstAdapterSlug() {
  const slug = Object.keys(sharedManifest.adapters).sort((a, b) => a.localeCompare(b))[0];
  assert.ok(slug, "Expected at least one adapter in catalog");
  return slug;
}

describe("agent-prompts CLI help", () => {
  test("prints global help on no args, help, --help, and -h with exit code 0", () => {
    for (const argv of [[], ["help"], ["--help"], ["-h"]]) {
      const res = runCli(argv);
      assert.equal(res.code, EXIT_OK);
      assert.equal(res.stderr, "");
      assert.match(res.stdout, /Usage: agent-prompts <command> \[options\]/);
      assert.match(res.stdout, /compose \[slug\]/);
      assert.match(res.stdout, /card <slug\.\.\.>/);
      assert.match(res.stdout, /vocab <slug\.\.\.>/);
    }
  });

  test("prints command-specific help for help <cmd> and <cmd> --help", () => {
    for (const cmd of ["list", "compose", "card", "vocab"]) {
      const a = runCli(["help", cmd]);
      const b = runCli([cmd, "--help"]);
      assert.equal(a.code, EXIT_OK);
      assert.equal(b.code, EXIT_OK);
      assert.equal(a.stdout, b.stdout);
      assert.match(a.stdout, new RegExp(`Usage: agent-prompts ${cmd}`));
    }
  });
});

describe("agent-prompts CLI list", () => {
  test("lists prompts, tasks, workflows, cards, vocab, and adapters in JSON and text", () => {
    const defaultList = runCli(["list", "--json"]);
    const promptsList = runCli(["list", "prompts", "--json"]);
    assert.equal(defaultList.code, EXIT_OK);
    assert.equal(promptsList.code, EXIT_OK);
    assert.equal(defaultList.stdout, promptsList.stdout);

    const parsedPrompts = JSON.parse(promptsList.stdout);
    assert.equal(parsedPrompts.length, sharedManifest.prompts.length);

    const tasksJson = JSON.parse(runCli(["list", "tasks", "--json"]).stdout);
    const workflowsJson = JSON.parse(runCli(["list", "workflows", "--json"]).stdout);
    assert.equal(tasksJson.length + workflowsJson.length, sharedManifest.prompts.length);
    assert.ok(tasksJson.every((item) => item.kind === "task"));
    assert.ok(workflowsJson.every((item) => item.kind === "workflow"));

    const cardsJson = JSON.parse(runCli(["list", "cards", "--json"]).stdout);
    assert.equal(cardsJson.length, sharedManifest.cards.length);

    const vocabJson = JSON.parse(runCli(["list", "vocab", "--json"]).stdout);
    assert.equal(vocabJson.length, sharedManifest.vocabularies.length);

    const adaptersJson = JSON.parse(runCli(["list", "adapters", "--json"]).stdout);
    assert.equal(adaptersJson.length, Object.keys(sharedManifest.adapters).length);

    const plainPrompts = runCli(["list", "prompts"]);
    assert.equal(plainPrompts.code, EXIT_OK);
    assert.equal(plainPrompts.stdout.trim().split("\n").length, sharedManifest.prompts.length);

    const leadingJsonList = runCli(["--json", "list"]);
    assert.equal(leadingJsonList.code, EXIT_OK);
    assert.equal(leadingJsonList.stdout, defaultList.stdout);

    const leadingJsonAdapters = runCli(["--json", "list", "adapters"]);
    assert.equal(leadingJsonAdapters.code, EXIT_OK);
    assert.deepEqual(JSON.parse(leadingJsonAdapters.stdout), adaptersJson);
  });
});

describe("agent-prompts CLI compose parity with assemble.ts", () => {
  test("composes general session with exact parity to buildAssembledPrompt", () => {
    const adapter = pickFirstAdapterSlug();
    const vocabA = sharedManifest.vocabularies[0]?.slug;
    const vocabB = sharedManifest.vocabularies[1]?.slug;
    assert.ok(vocabA && vocabB);

    const profileUrl = "https://example.com/custom-profile.md";
    const taskText = "Refactor config loader with strict validation";
    const res = runCli([
      "compose",
      "--mode",
      "inline",
      "--adapter",
      adapter,
      "--delivery",
      "ask-before-commit",
      "--context",
      "exhaustive",
      "--stage",
      "implement",
      "--vocab",
      `${vocabA},${vocabB}`,
      "--profile-url",
      profileUrl,
      "--task",
      taskText,
      "--scope",
      "cli/src",
    ]);

    assert.equal(res.code, EXIT_OK);
    assert.equal(res.stderr, "");

    const generalItem = createGeneralSessionItem(sharedManifest);
    const expected = buildAssembledPrompt({
      manifest: sharedManifest,
      item: generalItem,
      profile: { ...createDefaultUniversalProfile(), url: profileUrl },
      overridesOn: true,
      sessionOverrides: {
        ...EMPTY_SESSION_OVERRIDES,
        outputMode: "inline",
        harness: adapter,
        deliveryMode: "ask-before-commit",
        contextLoading: "exhaustive",
        lifecycleStage: "implement",
        scope: "cli/src",
        vocabs: [vocabA, vocabB],
      },
      paramValues: { [generalItem.slug]: { TASK_BRIEF: taskText } },
      vocabDocs: inForm(resolveVocabDocs(sharedManifest.vocabularies, [vocabA, vocabB]), {}),
    });

    assert.equal(res.stdout, `${expected.text}\n`);
  });

  test("attaches vocabulary without its explanations unless they are asked for", () => {
    const args = ["compose", "--mode", "compact", "--vocab", "composition"];
    const terms = runCli(args).stdout;
    assert.match(terms, /^- Counterchange$/m);
    assert.doesNotMatch(terms, /composition\.md/);
    const explained = runCli([...args, "--explained"]).stdout;
    assert.match(explained, /- Vocabulary: \S+\/composition\.md/);
    assert.doesNotMatch(explained, /^- Counterchange/m);
  });

  test("composes task prompt across compact, inline, and task-only modes with exact parity", () => {
    const taskItem = sharedManifest.prompts.find(
      (item) => item.kind === "task" && item.params.length > 0 && item.promptMd !== null,
    );
    assert.ok(taskItem, "Expected a parameterized task prompt");
    const firstParam = taskItem.params.find((param) => param.kind !== "harness");
    assert.ok(firstParam);
    const adapter = pickFirstAdapterSlug();

    for (const [mode, refPin] of [
      ["compact", "sha"],
      ["inline", "main"],
      ["task-only", "main"],
    ]) {
      const res = runCli([
        "compose",
        taskItem.slug,
        `--mode=${mode}`,
        `--adapter=${adapter}`,
        ...(refPin === "main" ? [] : [`--ref=${refPin}`]),
        "--param",
        `${firstParam.name}=custom-value`,
        "--json",
      ]);

      assert.equal(res.code, EXIT_OK);
      const parsed = JSON.parse(res.stdout);
      const expected = buildAssembledPrompt({
        manifest: sharedManifest,
        item: taskItem,
        profile: createDefaultUniversalProfile(),
        overridesOn: false,
        sessionOverrides: {
          ...EMPTY_SESSION_OVERRIDES,
          outputMode: mode,
          harness: adapter,
          refPin,
        },
        paramValues: { [taskItem.slug]: { [firstParam.name]: "custom-value" } },
      });

      assert.equal(parsed.slug, taskItem.slug);
      assert.equal(parsed.text, expected.text);
      assert.deepEqual(parsed.effective, expected.effective);
    }
  });

  test("resolves bare workflow slugs and supports --no-wrapper and --voice-ste", () => {
    const workflowItem = sharedManifest.prompts.find((item) => item.kind === "workflow");
    assert.ok(workflowItem);
    const bareSlug = workflowItem.slug.replace(/^workflow-/, "");

    const res = runCli([
      "compose",
      bareSlug,
      "--mode",
      "compact",
      "--no-wrapper",
      "--voice-ste",
      "--task",
      "Investigate intermittent timeout",
    ]);
    assert.equal(res.code, EXIT_OK);

    const expected = buildAssembledPrompt({
      manifest: sharedManifest,
      item: workflowItem,
      profile: createDefaultUniversalProfile(),
      overridesOn: false,
      sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode: "compact", wrapperOn: false },
      addendum: sharedManifest.cards.find((card) => card.slug === "ste-voice").content.trim(),
      paramValues: { [workflowItem.slug]: { TASK_BRIEF: "Investigate intermittent timeout" } },
    });

    assert.equal(res.stdout, `${expected.text}\n`);
  });
});

describe("agent-prompts CLI card and vocab commands", () => {
  test("composes multiple cards in canonical lifecycle order with exact parity", () => {
    const discover = sharedManifest.cards.find((card) => card.stage === "0 Discover");
    const deliver = sharedManifest.cards.find((card) => card.stage === "5 Deliver");
    const anytime = sharedManifest.cards.find((card) => card.stage === "Anytime");
    assert.ok(discover && deliver && anytime);

    const res = runCli(["card", anytime.slug, deliver.slug, discover.slug, discover.slug]);
    assert.equal(res.code, EXIT_OK);

    const expected = composeCombinedCards(sharedManifest.cards, [
      anytime.slug,
      deliver.slug,
      discover.slug,
    ]);
    assert.equal(res.stdout, `${expected.text}\n`);

    const jsonRes = runCli(["card", deliver.slug, discover.slug, "--json"]);
    assert.equal(jsonRes.code, EXIT_OK);
    const parsed = JSON.parse(jsonRes.stdout);
    assert.deepEqual(parsed.slugs, [discover.slug, deliver.slug]);
    assert.equal(parsed.totalWords, discover.words + deliver.words);
  });

  test("renders vocab slices in every format, for every purpose, with exact parity", () => {
    const slugs = ["composition", "typography"];
    const docs = resolveVocabDocs(sharedManifest.vocabularies, slugs);
    const expected = (form, pin = "main") =>
      `${writeLists({ docs, format: "terms", rawBase: rawBaseUrl(sharedManifest, pin), ...form })}\n`;
    const cases = [
      [[], expected({})],
      [["--explained"], expected({ explained: true })],
      [["--purpose", "check"], expected({ purpose: "check" })],
      [["--purpose=none"], expected({ purpose: null })],
      [["--format", "checklist"], expected({ format: "checklist" })],
      [["--format", "urls", "--ref", "sha"], expected({ format: "urls" }, "sha")],
    ];
    for (const [options, text] of cases) {
      const res = runCli(["vocab", ...slugs, ...options]);
      assert.equal(res.code, EXIT_OK, options.join(" "));
      assert.equal(res.stdout, text, options.join(" "));
    }
    assert.equal(new Set(cases.map(([, text]) => text)).size, cases.length);

    const legacyEntry = Object.entries(LEGACY_VOCAB_SLUG_ALIASES)[0];
    if (legacyEntry) {
      const [legacySlug, canonicalSlug] = legacyEntry;
      const legacyJson = JSON.parse(runCli(["vocab", legacySlug, "--json"]).stdout);
      assert.deepEqual(legacyJson.slugs, [canonicalSlug]);
    }
  });
});

describe("agent-prompts CLI validation and exit codes", () => {
  test("returns EXIT_USAGE (2) for invalid commands, flags, missing values, and bad enums", () => {
    const cases = [
      ["unknown-cmd"],
      ["--unknown-global"],
      ["--repo", "", "list"],
      ["--repo", "a", "--repo", "b", "list"],
      ["list", "--repo", "a", "--repo", "b"],
      ["--repo", "a", "list", "--repo", "b"],
      ["--repo", "a", "catalog", "--repo", "b"],
      ["--repo", "a", "compose", "--repo=b"],
      ["--repo=a", "card", "align-first", "--repo", "b"],
      ["--repo", "a", "vocab", "usability", "--repo", "b"],
      ["help", "nope"],
      ["help", "list", "extra"],
      ["list", "unknown-kind"],
      ["list", "prompts", "extra"],
      ["list", "--bogus"],
      ["list", "--json=true"],
      ["compose", "--mode", "invalid"],
      ["compose", "--mode", ""],
      ["compose", "--delivery", "invalid"],
      ["compose", "--context", "invalid"],
      ["compose", "--stage", "invalid"],
      ["compose", "--ref", "invalid"],
      ["compose", "--mode"],
      ["compose", "--vocab", ",,,"],
      ["compose", "--param", "NO_EQUALS"],
      ["compose", "--param", "lowercase=1"],
      ["compose", "--coding-style"],
      ["compose", "a", "b"],
      ["card"],
      ["card", "--unknown"],
      ["vocab"],
      ["vocab", "api-design", "--format", "invalid"],
      ["vocab", "api-design", "--purpose", "invalid"],
      ["vocab", "api-design", "--format", "checklist", "--purpose", "check"],
      ["vocab", "api-design", "--format", "urls", "--explained"],
      ["vocab", "api-design", "--ref", "sha"],
      ["compose", "--scope", "a", "--scope", "b"],
      ["compose", "--param", "TASK_BRIEF=a", "--param", "TASK_BRIEF=b"],
      ["compose", "--task", " "],
      ["compose", "--scope= "],
      ["vocab", "api-design", "--purpose", "check", "--purpose", "none"],
      ["compose", "--explained"],
      ["compose", "--mode", "inline", "--ref", "sha"],
      ["compose", "--ref", "main", "--mode", "task-only"],
      ["compose", "--mode", "task-only", "--profile-url", "https://example.com/own.md"],
      ["compose", "--stage", "verify", "--no-wrapper"],
      ["vocab", "api-design", "--explained=yes"],
      ["vocab", "api-design", "--unknown"],
    ];

    for (const argv of cases) {
      const res = runCli(argv);
      assert.equal(res.code, EXIT_USAGE, `Expected EXIT_USAGE for args: ${argv.join(" ")}`);
      assert.equal(res.stdout, "");
      assert.ok(
        res.stderr.startsWith("agent-prompts: "),
        `Missing CLI prefix for ${argv.join(" ")}`,
      );
    }

    for (const argv of [
      ["compose", "--bogus"],
      ["compose", "--bogus", "--json"],
    ]) {
      const res = runCli(argv);
      assert.equal(res.code, EXIT_USAGE);
      assert.match(res.stderr, /Unknown option "--bogus" for compose\./);
    }
  });

  test("returns EXIT_ERROR (1) for unknown catalog slugs, invalid params, invalid --task, and invalid --repo path", () => {
    const taskWithParams = sharedManifest.prompts.find(
      (item) =>
        item.kind === "task" &&
        item.params.some((param) => param.name === "DELIVERY_MODE") &&
        item.params.some((param) => param.name === "HARNESS_OVERLAY") &&
        !item.params.some((param) => param.name === "TASK_BRIEF"),
    );
    assert.ok(taskWithParams, "Expected a task prompt with DELIVERY_MODE and HARNESS_OVERLAY");

    const domainErrorCases = [
      ["compose", "nonexistent-prompt-slug"],
      ["compose", "--adapter", "nonexistent-adapter"],
      ["compose", "--vocab", "nonexistent-vocab"],
      ["card", "nonexistent-card"],
      ["vocab", "nonexistent-vocab"],
    ];
    for (const argv of domainErrorCases) {
      const res = runCli(argv);
      assert.equal(res.code, EXIT_ERROR, `Expected EXIT_ERROR for args: ${argv.join(" ")}`);
      assert.equal(res.stdout, "");
      assert.ok(res.stderr.includes("agent-prompts: "));
    }

    const unknownParamRes = runCli(["compose", taskWithParams.slug, "--param", "BOGUS_PARAM=1"]);
    assert.equal(unknownParamRes.code, EXIT_ERROR);
    assert.match(unknownParamRes.stderr, /Unknown parameter "BOGUS_PARAM"/);
    assert.match(unknownParamRes.stderr, /Valid parameters:/);
    assert.doesNotMatch(unknownParamRes.stderr, /HARNESS_OVERLAY/);

    const harnessParamRes = runCli([
      "compose",
      taskWithParams.slug,
      "--param",
      "HARNESS_OVERLAY=none",
    ]);
    assert.equal(harnessParamRes.code, EXIT_ERROR);
    assert.match(harnessParamRes.stderr, /HARNESS_OVERLAY.*--adapter/);

    const badDeliveryParamRes = runCli([
      "compose",
      taskWithParams.slug,
      "--param",
      "DELIVERY_MODE=bogus",
    ]);
    assert.equal(badDeliveryParamRes.code, EXIT_ERROR);
    assert.match(badDeliveryParamRes.stderr, /Invalid value "bogus" for parameter DELIVERY_MODE/);

    const badEmptyTaskModeRes = runCli(["compose", "--param", "EMPTY_TASK_MODE=bogus"]);
    assert.equal(badEmptyTaskModeRes.code, EXIT_ERROR);
    assert.match(badEmptyTaskModeRes.stderr, /Invalid value "bogus" for parameter EMPTY_TASK_MODE/);

    const unsupportedTaskFlagRes = runCli([
      "compose",
      taskWithParams.slug,
      "--task",
      "not supported on task slices",
    ]);
    assert.equal(unsupportedTaskFlagRes.code, EXIT_ERROR);
    assert.match(
      unsupportedTaskFlagRes.stderr,
      /--task applies only to general and workflow prompts/,
    );

    const badRepo = runBin(["--repo", "/nonexistent/path/to/repo", "list"]);
    assert.equal(badRepo.code, EXIT_ERROR);
    assert.match(badRepo.stderr, /Invalid prompt repository/);
  });

  test("an option that the copy would not hold is an error with a way out", () => {
    const cases = [
      ["audit-dependencies --delivery=end-to-end", "--param OUTPUT_MODE=apply"],
      [
        "ablate-agent-text --delivery=end-to-end --param=OUTPUT_MODE=draft-pr",
        "--param OUTPUT_MODE=apply",
      ],
      ["interrogate-change --delivery=end-to-end", "--delivery read-only"],
      [
        "ablate-agent-text --param=OUTPUT_MODE=draft-pr --delivery=ask-before-commit",
        "--delivery ask-before-commit rules it out",
      ],
      [
        "simplify-repository --param=DELIVERY_MODE=end-to-end --delivery=read-only",
        "--delivery read-only rules it out",
      ],
      [
        "debug-and-recover --mode=task-only --delivery=read-only",
        "--mode compact or --mode inline",
      ],
      [
        "audit-dependencies --mode=task-only --context=exhaustive",
        "--mode compact or --mode inline",
      ],
      [
        "audit-dependencies --mode=task-only --context=progressive",
        "--mode compact or --mode inline",
      ],
      ["audit-branch-security --mode=task-only --scope=src", "--mode compact or --mode inline"],
      ["audit-dependencies --scope=a --param=SCOPE=b", "--param SCOPE=b rules it out"],
      ["audit-dependencies --param=SCOPE=", "--mode inline or --mode task-only"],
      ["audit-dependencies --mode=task-only --adapter=cursor", "--mode compact or --mode inline"],
      ["general --mode=task-only --no-wrapper", "--mode compact or --mode inline"],
      ["general --stage=custom", "--mode inline"],
      ["general --stage=verify --no-wrapper", "--no-wrapper rules it out"],
      ["general --param=EMPTY_TASK_MODE=omit --task=x", "--task rules it out"],
      ["general --param=TASK_BRIEF=y --task=x", "--task rules it out"],
      ["general --mode=inline --ref=sha", "--mode compact"],
      ["general --explained", "name one with --vocab"],
    ];
    for (const [line, wayOut] of cases) {
      const res = runCli(["compose", ...line.split(" ")]);
      assert.equal(res.code, EXIT_USAGE, line);
      assert.equal(res.stdout, "", line);
      assert.match(res.stderr, /would have no effect/, line);
      assert.ok(res.stderr.includes(wayOut), `${line}: ${res.stderr}`);
    }
  });

  test("an option that the copy holds is taken, also when it names the standard value", () => {
    for (const line of [
      "ablate-agent-text --delivery=ask-before-merge --param=OUTPUT_MODE=draft-pr",
      "ablate-agent-text --delivery=end-to-end --param=OUTPUT_MODE=apply",
      "general --mode=task-only --context=exhaustive",
      "general --stage=auto --context=progressive --adapter=auto --ref=main",
      "general --mode=inline --stage=custom",
      "simplify-repository --delivery=read-only --param=DELIVERY_MODE=read-only",
    ]) {
      assert.equal(runCli(["compose", ...line.split(" ")]).stderr, "", line);
    }
    for (const { slug, params } of sharedManifest.prompts) {
      const named = params
        .filter(({ name, kind }) => kind !== "harness" && name !== "TASK_BRIEF")
        .map((param) => `--param=${param.name}=${param.default}`);
      for (const mode of ["compact", "inline", "task-only"]) {
        const argv = ["compose", slug, "--mode", mode, "--json"];
        const plain = runCli(argv);
        const { deliveryMode } = JSON.parse(plain.stdout).effective;
        const isPrinted = mode !== "task-only";
        const delivery = isPrinted ? [`--delivery=${deliveryMode}`] : [];
        const res = runCli([...argv, ...named, ...delivery]);
        assert.equal(res.stderr, "", `${slug} ${mode}`);
        assert.equal(JSON.parse(res.stdout).text, JSON.parse(plain.stdout).text, slug);
      }
    }
  });

  test("a checkout without the card behind --voice-ste is an error, not a silent omission", () => {
    const res = runCli(["compose", "--voice-ste"], {
      loadCatalog: () => ({ ...sharedManifest, cards: [] }),
    });
    assert.equal(res.code, EXIT_ERROR);
    assert.match(res.stderr, /Unknown card slug\(s\): ste-voice/);
  });

  test("warns on stderr when emitting raw URLs from a fallback placeholder repo, and stays silent offline", () => {
    const placeholderManifest = { ...sharedManifest, repo: "owner/agent-prompts" };
    const vocabSlug = sharedManifest.vocabularies[0]?.slug;
    const cardSlug = sharedManifest.cards[0]?.slug;
    assert.ok(vocabSlug && cardSlug);

    const runPlaceholder = (argv) => runCli(argv, { loadCatalog: () => placeholderManifest });

    const compactRes = runPlaceholder(["compose", "--mode", "compact"]);
    assert.equal(compactRes.code, EXIT_OK);
    assert.match(compactRes.stderr, /owner\/agent-prompts/);
    assert.match(compactRes.stderr, /--mode inline/);

    const urlsRes = runPlaceholder(["vocab", vocabSlug, "--format", "urls"]);
    assert.equal(urlsRes.code, EXIT_OK);
    assert.match(urlsRes.stderr, /owner\/agent-prompts/);
    assert.match(urlsRes.stderr, /--format terms/);

    const catalogRes = runPlaceholder(["catalog"]);
    assert.equal(catalogRes.code, EXIT_OK);
    assert.match(catalogRes.stderr, /owner\/agent-prompts/);

    const runWithoutCommit = (argv) =>
      runCli(argv, { loadCatalog: () => ({ ...sharedManifest, headSha: "main" }) });
    for (const argv of [
      ["catalog"],
      ["compose", "--ref", "sha"],
      ["compose", "--mode", "inline", "--ref", "sha"],
      ["compose", "--mode", "task-only", "--ref", "sha"],
      ["vocab", vocabSlug, "--format", "urls", "--ref", "sha"],
    ]) {
      const unpinned = runWithoutCommit(argv);
      assert.notEqual(unpinned.code, EXIT_OK);
      assert.match(unpinned.stderr, /no Git commit/);
    }
    assert.equal(runWithoutCommit(["compose", "--ref", "main"]).stderr, "");

    const bullet = runCli(["compose", "--task", "- fix the parser"]);
    assert.equal(bullet.code, EXIT_OK);
    assert.match(bullet.stdout, /\n- fix the parser/);

    for (const argv of [
      ["compose", "--mode", "inline"],
      ["compose", "--mode", "task-only"],
      ["card", cardSlug],
      ["list", "adapters"],
      ["vocab", vocabSlug, "--format", "terms"],
      ["vocab", vocabSlug, "--purpose", "check"],
    ]) {
      const offlineRes = runPlaceholder(argv);
      assert.equal(offlineRes.code, EXIT_OK);
      assert.equal(
        offlineRes.stderr,
        "",
        `Expected no stderr warning for offline args: ${argv.join(" ")}`,
      );
    }
  });
});

describe("agent-prompts CLI live binary execution and dynamic reload", () => {
  test("reflects on-disk edits immediately when targeting a checkout via --repo", () => {
    const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), "agent-prompts-cli-test-"));
    try {
      copyFixtureRepo(tmpRepo);
      const targetCard = sharedManifest.cards[0];
      assert.ok(targetCard);
      const sentinel = "LIVE_EDIT_SENTINEL_TOKEN_98765";
      const cardPath = path.join(tmpRepo, targetCard.path);
      fs.writeFileSync(cardPath, `${sentinel}\n`, "utf8");

      const res = runBin(["--repo", tmpRepo, "card", targetCard.slug], os.tmpdir());
      assert.equal(res.code, EXIT_OK);
      assert.equal(res.stderr, "");
      assert.equal(res.stdout.trim(), sentinel);
    } finally {
      fs.rmSync(tmpRepo, { recursive: true, force: true });
    }
  });

  test("rejects task files that escape the task directory via symlinks", () => {
    const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), "agent-prompts-cli-escape-"));
    const outsideFile = path.join(os.tmpdir(), `agent-prompts-outside-${Date.now()}.txt`);
    try {
      copyFixtureRepo(tmpRepo);
      fs.writeFileSync(outsideFile, "SECRET_OUTSIDE_CONTENT\n", "utf8");
      const taskItem = sharedManifest.prompts.find((item) => item.kind === "task");
      assert.ok(taskItem);
      const taskDir = path.join(tmpRepo, "tasks", taskItem.slug);
      const promptPath = path.join(taskDir, taskItem.primaryFile);

      fs.rmSync(promptPath);
      fs.symlinkSync(outsideFile, promptPath);
      const symlinkRes = runBin(["--repo", tmpRepo, "list", "tasks"], os.tmpdir());
      assert.equal(symlinkRes.code, EXIT_ERROR);
      assert.match(symlinkRes.stderr, /Path escapes task directory/);
    } finally {
      fs.rmSync(tmpRepo, { recursive: true, force: true });
      fs.rmSync(outsideFile, { force: true });
    }
  });

  test("resolves target checkout git origin over GITHUB_REPOSITORY when invoked via CLI", () => {
    const tmpRepo = fs.mkdtempSync(path.join(os.tmpdir(), "agent-prompts-cli-origin-"));
    try {
      copyFixtureRepo(tmpRepo);
      execFileSync("git", ["-C", tmpRepo, "init"], { stdio: "ignore" });
      execFileSync(
        "git",
        [
          "-C",
          tmpRepo,
          "remote",
          "add",
          "origin",
          "https://github.com/example-org/custom-prompts.git",
        ],
        { stdio: "ignore" },
      );

      const res = runBin(["--repo", tmpRepo, "compose", "--mode", "compact"], os.tmpdir(), {
        ...process.env,
        GITHUB_REPOSITORY: "calling-org/unrelated-ci-repo",
      });
      assert.equal(res.code, EXIT_OK);
      assert.match(
        res.stdout,
        /https:\/\/raw\.githubusercontent\.com\/example-org\/custom-prompts\/main\/prompts\/ROOT\.md/,
      );
      assert.doesNotMatch(res.stdout, /calling-org\/unrelated-ci-repo/);
    } finally {
      fs.rmSync(tmpRepo, { recursive: true, force: true });
    }
  });

  test("auto-resolves repo checkout from an unrelated working directory", () => {
    const res = runBin(["list", "adapters", "--json"], os.tmpdir());
    assert.equal(res.code, EXIT_OK);
    const parsed = JSON.parse(res.stdout);
    assert.equal(parsed.length, Object.keys(sharedManifest.adapters).length);
  });
});

describe("agent-prompts CLI architecture invariants", () => {
  test("keeps cli/src free of React/DOM coupling, console calls, org/vendor/host leaks, and oversize files", () => {
    const srcDir = path.join(cliDir, "src");
    const files = fs
      .readdirSync(srcDir)
      .filter((name) => name.endsWith(".ts"))
      .map((name) => path.join(srcDir, name));
    assert.ok(files.length >= 6);

    const rawOwner = sharedManifest.repo.split("/")[0]?.trim().toLowerCase() ?? "";
    const repoOwner = rawOwner && rawOwner !== "owner" ? rawOwner : "";
    const forbiddenLiterals = [
      ...(repoOwner ? [repoOwner] : []),
      "claude",
      "anthropic",
      "codex",
      "openai",
      "chatgpt",
      "gemini",
      "antigravity",
      "windsurf",
      "copilot",
      "opencode",
      "/home/",
      "/users/",
    ];

    for (const file of files) {
      const text = fs.readFileSync(file, "utf8");
      const lower = text.toLowerCase();
      const lineCount = text.split("\n").length;
      assert.ok(lineCount <= 350, `${path.relative(repoDir, file)} has ${lineCount} lines`);
      assert.doesNotMatch(text, /\b(window|document|localStorage|navigator)\.[a-zA-Z_$]/);
      assert.doesNotMatch(text, /from\s+["']react["']/);
      assert.doesNotMatch(text, /\bconsole\.[a-zA-Z_$]/);
      for (const literal of forbiddenLiterals) {
        assert.ok(
          !lower.includes(literal),
          `${path.relative(repoDir, file)} must not contain "${literal}"`,
        );
      }
    }
  });

  test("rejects catch-all filename suffixes (*Helper, *Util, *Manager, *Data, *Info) in cli/src", () => {
    const srcDir = path.join(cliDir, "src");
    const catchAllSuffix = /(?:helpers?|utils?|managers?|data|info)$/iu;
    const files = fs
      .readdirSync(srcDir)
      .filter((name) => /\.(?:ts|js|mjs)$/u.test(name))
      .map((name) => path.join(srcDir, name));
    assert.ok(files.length >= 6);

    const violations = files
      .filter((file) => catchAllSuffix.test(path.basename(file, path.extname(file))))
      .map((file) => path.relative(repoDir, file));
    assert.deepEqual(
      violations,
      [],
      `Avoid catch-all module names (*Helper, *Util, *Manager, *Data, *Info); rename for domain responsibility:\n${violations.join("\n")}`,
    );
  });

  test("bans fixed sleeps (setTimeout/setInterval/sleep/Atomics.wait) in cli/tests", () => {
    const sleepPattern = /\b(?:setTimeout|setInterval|sleep|Atomics\.wait)\s*\(/u;
    const testFiles = fs
      .readdirSync(testDir)
      .filter((name) => /\.(?:mjs|js|ts)$/u.test(name))
      .map((name) => path.join(testDir, name));
    assert.ok(testFiles.length >= 1);

    const violations = [];
    for (const file of testFiles) {
      const lines = fs.readFileSync(file, "utf8").split(/\r?\n/u);
      for (let i = 0; i < lines.length; i += 1) {
        if (sleepPattern.test(lines[i])) {
          violations.push(`${path.relative(repoDir, file)}:${i + 1}: ${lines[i].trim()}`);
        }
      }
    }
    assert.deepEqual(
      violations,
      [],
      `Avoid fixed sleeps in tests; use deterministic hooks, fake timers (t.mock.timers), or event-driven awaits:\n${violations.join("\n")}`,
    );
  });

  test("bans unjustified suppressions and TODO/FIXME markers in cli/src", () => {
    const srcDir = path.join(cliDir, "src");
    const files = fs
      .readdirSync(srcDir)
      .filter((name) => /\.(?:ts|js|mjs)$/u.test(name))
      .map((name) => path.join(srcDir, name));
    const lineRules = [
      {
        match: (line) => /\b(?:TODO|FIXME|XXX|HACK)\b/u.test(line),
        message: "open work belongs in an issue, not in a TODO/FIXME/XXX/HACK marker",
      },
      {
        match: (line) =>
          /(?:@ts-ignore|@ts-nocheck|\beslint-disable(?:-next-line|-line)?\b)/u.test(line),
        message: "banned suppression; fix the root cause instead",
      },
      {
        match: (line) =>
          /@ts-expect-error\b/u.test(line) &&
          !/@ts-expect-error(?:\s*[-:]\s*|\s+)[a-zA-Z0-9]/u.test(line),
        message: "@ts-expect-error requires an inline justification",
      },
      {
        match: (line) =>
          /\bbiome-ignore\b/u.test(line) && !/\bbiome-ignore\s+\S+\s*:\s*\S+/u.test(line),
        message: "biome-ignore requires '<rule>: <reason>'",
      },
    ];
    const collectFileViolations = (file) => {
      const rel = path.relative(repoDir, file);
      return fs
        .readFileSync(file, "utf8")
        .split(/\r?\n/u)
        .flatMap((line, idx) =>
          lineRules
            .filter((rule) => rule.match(line))
            .map((rule) => `${rel}:${idx + 1}: ${rule.message}`),
        );
    };
    const violations = files.flatMap(collectFileViolations);
    assert.deepEqual(
      violations,
      [],
      `Unjustified suppressions or bare TODO markers in cli/src:\n${violations.join("\n")}`,
    );
  });
});
