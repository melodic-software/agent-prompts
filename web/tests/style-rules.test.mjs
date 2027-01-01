import assert from "node:assert/strict";
import fs from "node:fs";
import { test } from "node:test";

const DIR = new URL("../src/styles/", import.meta.url);
const rules = fs.readdirSync(DIR).flatMap((file) => {
  const css = fs.readFileSync(new URL(file, DIR), "utf8");
  return [...css.matchAll(/([^{};]+)\{([^{}]*)\}/g)].map(([, selector, body]) => ({
    selector: selector.trim(),
    body,
  }));
});
const bodyOf = (wanted) => rules.find(({ selector }) => selector === wanted).body;

test("the bar stays above the gesture area of a phone, and all places beside it leave that room", () => {
  assert.match(bodyOf(":root"), /--safe-bottom: env\(safe-area-inset-bottom, 0px\);/);
  assert.match(
    bodyOf(":root"),
    /--bar-space: calc\(var\(--bar-height\) \+ var\(--safe-bottom\)\);/,
  );
  assert.match(bodyOf(".bar"), /padding-bottom: var\(--safe-bottom\);/);
  const users = rules.filter(({ body }) => body.includes("var(--bar-height)"));
  assert.deepEqual(
    users.map(({ selector }) => selector),
    [".bar-line", ":root"],
  );
});

test("a touch device does not zoom into a field, because no field has small text there", () => {
  const css = fs.readFileSync(new URL("controls.css", DIR), "utf8");
  assert.match(
    css,
    /@media \(pointer: coarse\) \{\s*:root :is\(input, select, textarea\):not\(\.search-field input\) \{\s*font-size: 1rem;/,
  );
  const stronger = rules
    .filter(({ body }) => body.includes("font-size:"))
    .flatMap(({ selector }) => selector.split(/,(?![^(]*\))/))
    .filter((selector) => /(input|select|textarea|-field)[^\s>]*$/.test(selector.trim()))
    .filter((selector) => !/^\s*(:root|\.search-field) /.test(selector))
    .filter((selector) => (selector.match(/[.#:[]/g) ?? []).length > 1);
  assert.deepEqual(stronger, []);
});

test("the copy that measures your rules is as wide as the field, also beside a scrollbar", () => {
  assert.match(bodyOf(".your-rules-page > .rules-measure"), /overflow: hidden;/);
});

test("the border of a field that lacks something beats the border of every field", () => {
  assert.match(bodyOf('.window [aria-invalid="true"]'), /border-color: var\(--danger\);/);
});

test("every value with a name is used", () => {
  const declared = new Set(rules.flatMap(({ body }) => body.match(/--[\w-]+(?=:)/g) ?? []));
  const css = fs
    .readdirSync(DIR)
    .map((file) => fs.readFileSync(new URL(file, DIR), "utf8"))
    .join("\n");
  const used = new Set([...css.matchAll(/var\((--[\w-]+)/g)].map(([, name]) => name));
  assert.deepEqual(
    [...declared].filter((name) => !used.has(name)),
    [],
  );
});
