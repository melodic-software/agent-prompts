import assert from "node:assert/strict";
import { test } from "node:test";

import { buildDocsByPath, parseMarkdown } from "../src/domain/markdown.ts";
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
  const documents = [
    manifest.vocabularyIndex,
    ...manifest.rulesDocs,
    ...manifest.vocabDomains,
    ...manifest.vocabularies,
    ...manifest.cards,
    ...manifest.guides,
    ...Object.values(manifest.adapters),
    ...manifest.prompts.flatMap(({ slug, promptMd, verbatimMd }) =>
      [promptMd, verbatimMd]
        .filter(Boolean)
        .map((content) => ({ path: `tasks/${slug}/prompt.md`, content })),
    ),
  ];

  for (const { path, content } of documents) {
    const nodes = parseMarkdown(content, { docsByPath, currentDocPath: path });
    assert.ok(nodes.length, path);
    assert.doesNotMatch(textOutsideCode(nodes), /`{3}|~{3}|\[[^\]\n]*\]\(|\*\*/, path);
  }
});
