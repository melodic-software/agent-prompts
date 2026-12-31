import assert from "node:assert/strict";
import fs from "node:fs";
import { describe, test } from "node:test";

import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };
import config from "../config/look.json" with { type: "json" };
import { between, freeHue, toLinear, toneOf } from "../src/look/hues.ts";
import { PATHS } from "../src/look/iconPaths.ts";
import { domainLook, hueRules } from "../src/look/look.ts";
import { manifest } from "./support.mjs";

const missing = (names, entries) => [...new Set(names)].filter((name) => !(name in entries));

describe("look.json names a look for all content", () => {
  const places = {
    domains: manifest.vocabDomains.map((d) => d.slug),
    families: taxonomy.vocabFamilies.map((f) => f.slug),
    stages: [...taxonomy.cardStages.lifecycle, taxonomy.cardStages.anytime].map((s) =>
      s.replace(/^\d+ /, ""),
    ),
    categories: manifest.prompts.map((p) => p.category),
    texts: [...manifest.rulesDocs.map((d) => d.group), "Guides"],
  };
  for (const [part, names] of Object.entries(places)) {
    test(`every entry of ${part} has its own look`, () => {
      assert.deepEqual(
        missing(names, config[part]),
        [],
        `Shown with the neutral look until web/config/look.json names them under "${part}"`,
      );
    });
  }

  test("every icon is drawn in iconPaths.ts", () => {
    const icons = Object.values(config)
      .flatMap((part) => ("icon" in part ? [part] : Object.values(part)))
      .flatMap((entry) => entry.icon ?? []);
    assert.deepEqual(missing(icons, PATHS), []);
  });
});

describe("hues by rule", () => {
  test("a new domain gets the widest free place inside its family", () => {
    assert.equal(freeHue([8, 346, 322]), 334);
    assert.equal(freeHue([148, 168, 192, 214]), 180);
  });
  test("a family with fewer than two known hues gives none", () => {
    assert.equal(freeHue([]), undefined);
    assert.equal(freeHue([40]), undefined);
  });
  test("a new stage stands between its neighbors, the shorter way round", () => {
    assert.equal(between(205, 160), 182.5);
    assert.equal(between(350, 10), 0);
  });
  test("a name without any entry is gray and has an icon", () => {
    assert.deepEqual(domainLook("no-such-domain"), { hue: "gray", icon: "circle" });
  });
});

const css = ["hues", "tokens"]
  .map((name) => fs.readFileSync(new URL(`../src/styles/${name}.css`, import.meta.url), "utf8"))
  .join("\n");
function tokensOf(theme) {
  const found = new Map();
  for (const [, body] of css.matchAll(
    new RegExp(`html\\[data-theme="${theme}"\\][^{]*\\{([^}]*)\\}`, "g"),
  ))
    for (const [, name, value] of body.matchAll(/--([\w-]+): oklch\(([^;/]*)\);/g))
      found.set(name, value);
  return found;
}
function amount(source, vars) {
  const text = source.replace(/var\(--(\w+)(?:, ([\d.]+))?\)/g, (_, name, other) =>
    String(vars[name] ?? other),
  );
  const numbers = text.match(/[\d.]+/g).map(Number);
  const product = text.includes("*") ? numbers[0] * numbers[1] : numbers[0];
  return text.startsWith("min(") ? Math.min(product, numbers.at(-1)) : product;
}
function luminance(value, vars) {
  const [, l, c, h] = /^((?:var\([^)]*\)|[\d.]+)) (.+) (\S+)$/.exec(value);
  const hue = h === "none" ? 0 : amount(h, vars);
  const [r, g, b] = toLinear(amount(l, vars), amount(c, vars), hue).map((v) =>
    Math.min(1, Math.max(0, v)),
  );
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a, b) => (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);

const GROUNDS = ["panel", "bg", "t1", "pale", "t2"];
const PAIRS = [
  ...[...GROUNDS, "t3"].flatMap((ground) => [
    ["ink", ground, 4.5],
    ["ink-muted", ground, 4.5],
    ["deep", ground, 4.5],
  ]),
  ["on-block", "block", 4.5],
  ["on-solid", "solid", 4.5],
  ["on-solid", "solid-hover", 4.5],
  ...GROUNDS.flatMap((ground) => [["edge", ground, 3]]),
  ...["panel", "bg", "t1", "pale"].map((ground) => ["control", ground, 3]),
];

describe("contrast holds for every hue", () => {
  const hues = Array.from({ length: 360 }, (_, hue) => toneOf(hue));
  for (const theme of ["light", "dark"]) {
    test(`the ${theme} theme`, (t) => {
      const tokens = tokensOf(theme);
      const low = [];
      const lowest = [];
      for (const [front, back, least] of PAIRS) {
        const all = hues.map(({ hue, tint, strong }) => {
          const vars = { h: hue, ct: tint, cs: strong };
          return contrast(luminance(tokens.get(front), vars), luminance(tokens.get(back), vars));
        });
        const worst = Math.min(...all);
        lowest.push(`${front}/${back} ${worst.toFixed(2)}`);
        if (worst < least)
          low.push(`${front} on ${back}: ${worst.toFixed(2)} at ${all.indexOf(worst)}`);
      }
      t.diagnostic(`lowest: ${lowest.join(", ")}`);
      assert.deepEqual(low, []);
    });
  }

  test("a head with a lightness of its own keeps the contrast of its label", () => {
    const tokens = tokensOf("light");
    for (const { hue, block } of Object.values(config.kinds).filter((kind) => kind.block)) {
      const { tint, strong } = toneOf(hue);
      const vars = { h: hue, ct: tint, cs: strong, bl: block };
      const label = luminance(tokens.get("on-block"), vars);
      assert.ok(contrast(label, luminance(tokens.get("block"), vars)) >= 4.5);
    }
  });

  test("each hue reaches the style sheet once", () => {
    const names = [...hueRules().matchAll(/data-hue="([^"]+)"/g)].map(([, name]) => name);
    assert.equal(new Set(names).size, names.length);
    assert.ok(names.includes("gray"));
  });
});
