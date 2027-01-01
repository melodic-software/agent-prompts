import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { parseDomainReadme } from "../scripts/build-vocab-manifest.mjs";

const HEAD =
  "| Title | File | Scope | Related | When to Load |\n| :--- | :--- | :--- | :--- | :--- |";
const row = (title, slug) => `| ${title} | [${slug}.md](${slug}.md) | Web | \`x\` | Always |`;
const helpers = {
  firstLineTitle: (lines) => lines[0].replace("# ", ""),
  parseReadmeSummary: () => "Summary",
};
const parse = (...blocks) =>
  parseDomainReadme(
    { slug: "sample", title: "Sample" },
    ["# Sample", "## Vocabulary Index", ...blocks].join("\n\n"),
    helpers,
  );

describe("sub-groups of a vocabulary domain", () => {
  test("an index without headings becomes one group named after the domain", () => {
    const { entries, subGroups } = parse([HEAD, row("One", "one"), row("Two", "two")].join("\n"));
    assert.deepEqual(subGroups, [{ name: "Sample", count: 2 }]);
    assert.deepEqual(
      entries.map(({ slug, subGroup, tierOrder }) => [slug, subGroup, tierOrder]),
      [
        ["one", "Sample", 0],
        ["two", "Sample", 0],
      ],
    );
  });

  test("headings keep their order and counts", () => {
    const { entries, subGroups } = parse(
      "### First",
      [HEAD, row("One", "one")].join("\n"),
      "### Second",
      [HEAD, row("Two", "two"), row("Three", "three")].join("\n"),
    );
    assert.deepEqual(subGroups, [
      { name: "First", count: 1 },
      { name: "Second", count: 2 },
    ]);
    assert.deepEqual(
      entries.map(({ tierOrder }) => tierOrder),
      [0, 1, 1],
    );
  });

  test("a list above the first heading stops the build", () => {
    assert.throws(
      () =>
        parse(
          [HEAD, row("Stray", "stray")].join("\n"),
          "### First",
          [HEAD, row("One", "one")].join("\n"),
        ),
      /sample\/README\.md lists 1 file\(s\) above the first ### heading/,
    );
  });
});
