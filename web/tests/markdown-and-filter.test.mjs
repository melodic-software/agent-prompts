import assert from "node:assert/strict";
import { describe, test } from "node:test";

import {
  buildPaginationWindow,
  filterAndSortPrompts,
  filterRulesDocs,
  paginateItems,
} from "../src/domain/filter.ts";
import { buildDocsByPath, parseMarkdown } from "../src/domain/markdown.ts";
import { buildSourceFilesMap, createGeneralSessionItem } from "../src/domain/sources.ts";
import { splitTableRow } from "../src/domain/tableRow.ts";
import { manifest } from "./support.mjs";

test("manifest table rows keep escaped pipes inside their cells", () => {
  assert.deepEqual(splitTableRow("| one | two \\| three | |"), ["one", "two | three", ""]);
});

function textOutsideCode(nodes) {
  return nodes
    .map((node) => {
      if (node.type === "text") return node.text;
      return node.children ? textOutsideCode(node.children) : "";
    })
    .join("");
}

test("every manifest document parses without raw Markdown outside code", () => {
  const docsByPath = buildDocsByPath(manifest);
  const prompts = [createGeneralSessionItem(manifest.headSha), ...manifest.prompts];
  const documents = [
    manifest.vocabularyIndex,
    ...manifest.rulesDocs,
    ...manifest.vocabDomains,
    ...manifest.vocabularies,
    ...manifest.cards,
    ...manifest.guides,
    ...Object.values(manifest.adapters),
    ...prompts.flatMap((item) => Object.values(buildSourceFilesMap(manifest, item))),
  ];

  for (const { path, content } of documents) {
    const nodes = parseMarkdown(content, { docsByPath, currentDocPath: path });
    assert.ok(nodes.length, path);
    assert.doesNotMatch(textOutsideCode(nodes), /`{3}|~{3}|\[[^\]\n]*\]\(|\*\*/, path);
  }
});

describe("catalog filtering and pagination", () => {
  test("uses all-word matching and honors pinned ordering", () => {
    const pinnedFirst = filterAndSortPrompts({
      prompts: manifest.prompts,
      search: "",
      category: "All",
      sort: "pinned",
      pinned: new Set(["ablate-agent-text"]),
    });
    assert.equal(pinnedFirst[0]?.slug, "ablate-agent-text");

    const multiWord = filterAndSortPrompts({
      prompts: manifest.prompts,
      search: "ablate replicates",
      category: "All",
      sort: "az",
      pinned: new Set(),
    });
    assert.equal(multiWord.length, 1);
    assert.equal(multiWord[0]?.slug, "ablate-agent-text");
  });

  test("rules search matches every word and an empty search keeps all docs", () => {
    assert.deepEqual(filterRulesDocs(manifest.rulesDocs, "  "), manifest.rulesDocs);
    const hits = filterRulesDocs(manifest.rulesDocs, "ROOT  prompts/");
    assert.ok(hits.some((doc) => doc.id === "prompts/ROOT.md"));
    assert.ok(hits.length < manifest.rulesDocs.length);
    assert.deepEqual(filterRulesDocs(manifest.rulesDocs, "root no-such-word"), []);
  });

  test("auto-hides pager when items fit on one page", () => {
    const small = paginateItems([1, 2, 3], 1, 18);
    assert.equal(small.showPager, false);

    const large = paginateItems(
      Array.from({ length: 25 }, (_, idx) => idx),
      2,
      18,
    );
    assert.equal(large.showPager, true);
    assert.equal(large.totalPages, 2);
    assert.equal(large.pageItems.length, 7);
  });

  test("builds windowed ellipsis pagination cleanly when total pages exceed 7", () => {
    assert.deepEqual(buildPaginationWindow(1, 5), [1, 2, 3, 4, 5]);
    assert.deepEqual(buildPaginationWindow(2, 10), [1, 2, 3, 4, 5, "ellipsis", 10]);
    assert.deepEqual(buildPaginationWindow(5, 10), [1, "ellipsis", 4, 5, 6, "ellipsis", 10]);
    assert.deepEqual(buildPaginationWindow(9, 10), [1, "ellipsis", 6, 7, 8, 9, 10]);
  });
});
