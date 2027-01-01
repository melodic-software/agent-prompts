import assert from "node:assert/strict";
import { describe, test } from "node:test";

import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };
import { checkOutputModes } from "../scripts/output-modes.mjs";
import { buildAssembledPrompt } from "../src/domain/assemble.ts";
import { toParamSpec } from "../src/domain/classifyParam.ts";
import { EMPTY_SESSION_OVERRIDES } from "../src/domain/effectiveSettings.ts";
import {
  allowedPermissions,
  choosePermission,
  isReadingMode,
  PERMISSIONS,
} from "../src/domain/permission.ts";
import { createDefaultUniversalProfile, createGeneralSessionItem } from "../src/domain/sources.ts";
import { buildLocalPromptItem } from "../src/state/backup.ts";
import { normalizeLocalPrompts, normalizeUniversalProfile } from "../src/state/storage.ts";
import { findPrompt, manifest } from "./support.mjs";

const READING = ["read-only", "report-only", "plan-only", "diagnose-only"];
const DELIVERY = ["read-only", "ask-before-commit", "ask-before-merge", "end-to-end"];
const FORMATS = ["compact", "inline", "task-only"];
const items = [createGeneralSessionItem(manifest), ...manifest.prompts];

const universal = (fields = {}) => ({ ...createDefaultUniversalProfile(), ...fields });

function assemble(item, { overrides = {}, profile = universal(), values = {} } = {}) {
  return buildAssembledPrompt({
    manifest,
    item,
    profile,
    overridesOn: false,
    sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, ...overrides },
    paramValues: { [item.slug]: values },
  });
}

const valuesIn = (text, name) =>
  [...text.matchAll(new RegExp(`- \`${name}\`: \`([^\`]*)\``, "g"))].map((match) => match[1]);

function modesIn(item, text) {
  const own = item.params.find((param) => param.name === "OUTPUT_MODE");
  const outputMode = own ? (valuesIn(text, "OUTPUT_MODE").at(-1) ?? own.default) : null;
  return { outputMode, deliveries: valuesIn(text, "DELIVERY_MODE") };
}

const everyCase = items.flatMap((item) => {
  const own = item.params.find((param) => param.name === "OUTPUT_MODE");
  const asked = own?.options.map((OUTPUT_MODE) => ({ OUTPUT_MODE })) ?? [{}];
  return FORMATS.flatMap((outputMode) =>
    DELIVERY.flatMap((deliveryMode) =>
      asked.flatMap((values) => [
        { item, values, overrides: { outputMode, deliveryMode } },
        { item, values, profile: universal({ outputMode, deliveryMode }) },
      ]),
    ),
  );
});

describe("what an agent may do", () => {
  test("no copy combines a mode that reads with a permission to change, or the reverse", () => {
    const named = everyCase
      .map(({ item, ...choice }) => modesIn(item, assemble(item, choice).text))
      .filter(({ outputMode, deliveries }) => outputMode !== null && deliveries.length > 0);
    const opposite = named.filter(({ outputMode, deliveries }) =>
      deliveries.some((delivery) => READING.includes(outputMode) !== (delivery === "read-only")),
    );
    assert.deepEqual(opposite, []);
    assert.ok(named.length > 700, String(named.length));
  });

  test("no copy lets a mode do more or less than its permission says", () => {
    const order = PERMISSIONS.map(({ mode }) => mode);
    const wrong = everyCase.filter(({ item, ...choice }) => {
      const { deliveryMode, taskOutputMode } = assemble(item, choice).effective;
      if (taskOutputMode === null) return false;
      const { atLeast, atMost } = taxonomy.outputModes[taskOutputMode];
      const at = order.indexOf(deliveryMode);
      return at < order.indexOf(atLeast) || at > order.indexOf(atMost);
    });
    assert.deepEqual(wrong, []);
  });

  describe("a prompt with a mode that opens a draft pull request", () => {
    const ablate = findPrompt("ablate-agent-text");
    const modesFor = (deliveryMode, OUTPUT_MODE) => {
      const values = { OUTPUT_MODE };
      const { effective } = assemble(ablate, { values, overrides: { deliveryMode } });
      return [effective.deliveryMode, effective.taskOutputMode, effective.heldBackBy];
    };

    test("gets the mode that fits the chosen permission, from every state", () => {
      const fitting = {
        "read-only": ["read-only"],
        "ask-before-commit": ["apply"],
        "ask-before-merge": ["draft-pr", "apply"],
        "end-to-end": ["apply"],
      };
      assert.deepEqual(allowedPermissions(ablate), Object.keys(fitting));
      for (const [mode, modes] of Object.entries(fitting)) {
        for (const OUTPUT_MODE of ["read-only", "draft-pr", "apply"]) {
          const values = { [ablate.slug]: { OUTPUT_MODE } };
          const { outputMode } = choosePermission(ablate, universal(), mode, values);
          const next = outputMode ?? "read-only";
          assert.ok(modes.includes(next), `${mode} from ${OUTPUT_MODE}: ${next}`);
        }
      }
    });

    test("holds a saved mode back where the permission allows less, and the reverse", () => {
      assert.deepEqual(modesFor("ask-before-commit", "draft-pr"), [
        "ask-before-commit",
        "apply",
        "DELIVERY_MODE",
      ]);
      assert.deepEqual(modesFor("end-to-end", "draft-pr"), [
        "ask-before-merge",
        "draft-pr",
        "OUTPUT_MODE",
      ]);
    });

    test("does not offer a permission that none of its modes fits", () => {
      const options = ["read-only", "draft-pr"];
      const params = [{ name: "OUTPUT_MODE", default: "read-only", options }];
      const item = { ...ablate, params };
      assert.deepEqual(allowedPermissions(item), ["read-only", "ask-before-merge"]);
      const { effective } = assemble(item, {
        values: { OUTPUT_MODE: "draft-pr" },
        overrides: { deliveryMode: "ask-before-commit" },
      });
      assert.deepEqual(
        [effective.deliveryMode, effective.taskOutputMode],
        ["read-only", "read-only"],
      );
    });
  });

  test("the stricter side wins and says that it decided", () => {
    const audit = findPrompt("audit-dependencies");
    const asked = assemble(audit, { overrides: { deliveryMode: "end-to-end" } }).effective;
    assert.equal(asked.deliveryMode, "read-only");
    assert.equal(asked.deliverySource, "task output mode");
    assert.deepEqual([asked.taskOutputMode, asked.heldBackBy], ["read-only", "OUTPUT_MODE"]);

    const values = { OUTPUT_MODE: "apply" };
    const held = assemble(audit, { values, overrides: { deliveryMode: "read-only" } }).effective;
    assert.deepEqual([held.taskOutputMode, held.heldBackBy], ["read-only", "DELIVERY_MODE"]);

    const agreed = assemble(audit, { values, overrides: { deliveryMode: "end-to-end" } }).effective;
    assert.equal(agreed.deliveryMode, "end-to-end");
    assert.deepEqual([agreed.taskOutputMode, agreed.heldBackBy], ["apply", null]);

    const program = findPrompt("run-auditable-program");
    const plan = assemble(program, { overrides: { deliveryMode: "read-only" } });
    assert.equal(plan.effective.taskOutputMode, "plan-only");
    assert.match(plan.text, /- `OUTPUT_MODE`: `plan-only`/);
  });

  test("diagnose-only only reads", () => {
    const rethink = findPrompt("rethink-project");
    const values = { OUTPUT_MODE: "diagnose-only" };
    const profile = universal({ deliveryMode: "end-to-end" });
    assert.equal(assemble(rethink, { values, profile }).effective.deliveryMode, "read-only");
  });

  test("Universal follows each prompt as shipped, and a chosen ask-before-merge holds for all", () => {
    const deliveries = (profile) =>
      items.map((item) => [item.slug, assemble(item, { profile }).effective.deliveryMode]);
    const endToEnd = (profile) =>
      deliveries(profile)
        .filter(([, mode]) => mode === "end-to-end")
        .map(([slug]) => slug);
    assert.deepEqual(endToEnd(universal()), ["drain-repository-backlog"]);
    assert.deepEqual(endToEnd(universal({ deliveryMode: "ask-before-merge" })), []);
    const writing = deliveries(universal({ deliveryMode: "ask-before-commit" })).filter(
      ([, mode]) => mode !== "read-only",
    );
    const reading = items.filter(({ params }) =>
      READING.includes(params.find(({ name }) => name === "OUTPUT_MODE")?.default),
    );
    assert.ok(reading.length > 0);
    assert.equal(writing.length, items.length - reading.length);
    assert.ok(writing.every(([, mode]) => mode === "ask-before-commit"));
  });

  test("a Universal saved by an older build copies as it did; a choice of today is kept", () => {
    const drain = findPrompt("drain-repository-backlog");
    const deliveryOf = (raw) =>
      assemble(drain, { profile: normalizeUniversalProfile(raw) }).effective.deliveryMode;
    assert.equal(deliveryOf({ deliveryMode: "ask-before-merge" }), "end-to-end");
    assert.equal(deliveryOf({ deliveryMode: "ask-before-commit" }), "ask-before-commit");
    const reload = (profile) => JSON.parse(JSON.stringify(profile));
    assert.equal(deliveryOf(reload(universal())), "end-to-end");
    const chosen = reload(universal({ deliveryMode: "ask-before-merge" }));
    assert.equal(deliveryOf(chosen), "ask-before-merge");
    assert.equal(deliveryOf(reload(normalizeUniversalProfile(chosen))), "ask-before-merge");
  });
});

describe("an own copy of a prompt", () => {
  const copyOf = (source) =>
    buildLocalPromptItem(
      {
        existingSlug: null,
        from: source.slug,
        title: source.title,
        summary: "",
        category: "Own",
        slot: source.slot,
        body: source.promptMd ?? source.verbatimMd,
      },
      source,
    );
  const reloaded = (item) => {
    const params = item.params.map(({ name, default: standard, allowed }) => ({
      name,
      default: standard,
      allowed,
      kind: "text",
      options: [],
      presets: [],
    }));
    return normalizeLocalPrompts(JSON.parse(JSON.stringify([{ ...item, params }])))[0];
  };

  test("may change what its source may change, also when an older build saved it", () => {
    const source = findPrompt("audit-dependencies");
    for (const item of [copyOf(source), reloaded(copyOf(source))]) {
      assert.deepEqual(allowedPermissions(item), allowedPermissions(source));
      const { deliveryMode, outputMode } = choosePermission(
        item,
        universal(),
        "ask-before-merge",
        {},
      );
      const values = { OUTPUT_MODE: outputMode };
      const { text, effective } = assemble(item, { values, overrides: { deliveryMode } });
      assert.equal(effective.deliveryMode, "ask-before-merge");
      assert.deepEqual(new Set(valuesIn(text, "OUTPUT_MODE")), new Set(["apply"]));
    }
  });

  test("has the fields of its source, and every shipped field is known by its written form", () => {
    for (const source of manifest.prompts.filter(({ kind }) => kind === "task")) {
      assert.deepEqual(source.params.map(toParamSpec), source.params);
      const copy = copyOf(source);
      const known = new Set(copy.params.map(({ name }) => name));
      assert.deepEqual(
        copy.params,
        source.params.filter(({ name }) => known.has(name)),
      );
      assert.deepEqual(reloaded(copy).params, copy.params);
    }
  });
});

describe("the marks of OUTPUT_MODE values", () => {
  const marks = taxonomy.outputModes;

  test("every value in use has a mark", () => {
    assert.deepEqual(Object.keys(marks).filter(isReadingMode), READING);
    for (const { slug, params } of manifest.prompts) {
      const own = params.find((param) => param.name === "OUTPUT_MODE");
      if (own) checkOutputModes(own, marks, slug);
    }
  });

  test("the build stops at a value without a mark and at a prompt that could not only read", () => {
    const check =
      (options, value = options[0]) =>
      () =>
        checkOutputModes({ options, default: value }, marks, "sample");
    assert.throws(check(["read-only", "rewrite-all"]), /sample.*rewrite-all/);
    assert.throws(check(["read-only"], "rewrite-all"), /sample.*rewrite-all/);
    assert.throws(check([]), /sample/);
    assert.throws(check(["apply", "draft-pr"]), /sample.*only reads/);
    assert.throws(check(["read-only", "constructor"]), /constructor.*no mark/);
    const checkMark = (atLeast, atMost) => () =>
      checkOutputModes({ options: ["x"], default: "x" }, { x: { atLeast, atMost } }, "s");
    assert.throws(checkMark("read-only", "end-to-end"), /both/);
    assert.throws(checkMark("end-to-end", "ask-before-merge"), /in this order/);
    assert.throws(checkMark("ask-before-merge", "always"), /in this order/);
    assert.throws(checkMark("sometimes", "end-to-end"), /in this order/);
    check(["read-only"])();
  });
});
