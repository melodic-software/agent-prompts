import assert from "node:assert/strict";
import { describe, test } from "node:test";

import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };
import { checkOutputModes } from "../scripts/output-modes.mjs";
import { buildAssembledPrompt } from "../src/domain/assemble.ts";
import { EMPTY_SESSION_OVERRIDES } from "../src/domain/effectiveSettings.ts";
import { createDefaultUniversalProfile, createGeneralSessionItem } from "../src/domain/sources.ts";
import { normalizeUniversalProfile } from "../src/state/storage.ts";
import { findPrompt, manifest } from "./support.mjs";

const READING = ["read-only", "report-only", "plan-only", "diagnose-only"];
const DELIVERY = ["read-only", "ask-before-commit", "ask-before-merge", "end-to-end"];
const FORMATS = ["compact", "inline", "task-only"];
const items = [createGeneralSessionItem(manifest), ...manifest.prompts];

const universal = (fields = {}) => ({
  ...createDefaultUniversalProfile(),
  ...fields,
});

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
  // Why: a compact copy names the mode only when it is not the prompt's own default.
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

  test("the stricter side wins and says that it decided", () => {
    const audit = findPrompt("audit-dependencies");
    const asked = assemble(audit, {
      overrides: { deliveryMode: "end-to-end" },
    }).effective;
    assert.equal(asked.deliveryMode, "read-only");
    assert.equal(asked.deliverySource, "task output mode");
    assert.deepEqual([asked.taskOutputMode, asked.heldBackBy], ["read-only", "OUTPUT_MODE"]);

    const values = { OUTPUT_MODE: "apply" };
    const held = assemble(audit, {
      values,
      overrides: { deliveryMode: "read-only" },
    }).effective;
    assert.deepEqual([held.taskOutputMode, held.heldBackBy], ["read-only", "DELIVERY_MODE"]);

    const agreed = assemble(audit, {
      values,
      overrides: { deliveryMode: "end-to-end" },
    }).effective;
    assert.equal(agreed.deliveryMode, "end-to-end");
    assert.deepEqual([agreed.taskOutputMode, agreed.heldBackBy], ["apply", null]);

    const program = findPrompt("run-auditable-program");
    const plan = assemble(program, {
      overrides: { deliveryMode: "read-only" },
    });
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
    assert.equal(writing.length, items.length - 14);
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

describe("the marks of OUTPUT_MODE values", () => {
  const marks = taxonomy.outputModes;

  test("every value in use is marked as reading or changing", () => {
    assert.deepEqual(new Set(marks.reading), new Set(READING));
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
    assert.throws(
      () =>
        checkOutputModes(
          { options: ["x"], default: "x" },
          { reading: ["x"], changing: ["x"] },
          "s",
        ),
      /both/,
    );
    check(["read-only"])();
  });
});
