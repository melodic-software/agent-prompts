import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { parseDomainReadme } from "../scripts/build-vocab-manifest.mjs";
import { startComponentServer } from "./component-server.mjs";
import { findVocab, manifest } from "./support.mjs";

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
  const loadComponent = startComponentServer();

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

  test("a domain without sub-groups shows its name once", async () => {
    const plain = { ...findVocab("databases"), domain: "Data Systems", subGroup: "Data Systems" };
    const grouped = { ...plain, subGroup: "Storage" };
    const domain = { ...manifest.vocabDomains[0], slug: "data", title: "Data Systems" };
    const noop = () => {};
    const card = async (doc) => {
      const { VocabCard } = await loadComponent("VocabCard");
      return renderToStaticMarkup(
        createElement(VocabCard, {
          doc,
          selected: false,
          showDomainBadge: true,
          relatedDocs: [],
          onToggleSelect: noop,
          onInspect: noop,
          onCopySingle: noop,
        }),
      );
    };
    const breadcrumb = async (doc) => {
      const { VocabInspector } = await loadComponent("VocabInspector");
      const html = renderToStaticMarkup(
        createElement(VocabInspector, {
          doc,
          domain,
          allVocabs: [doc],
          vocabBySlug: new Map([[doc.slug, doc]]),
          inspectContext: null,
          vocabMode: "domains",
          activeDomain: domain,
          selectedVocabSet: new Set(),
          relatedGraph: new Map(),
          renderView: "rendered",
          rawBase: "https://example.test/raw",
          blobBase: "https://example.test/blob",
          docsByPath: new Map(),
          onBackToResults: noop,
          onBackToDomains: noop,
          onDrillDomain: noop,
          onInspect: noop,
          onToggleSelect: noop,
          onCopySingle: noop,
          onAttachSingle: noop,
          onEditLocalVocab: noop,
          onRenderViewChange: noop,
          onCopyText: noop,
        }),
      );
      return /aria-label="Breadcrumb">(.*?)<\/nav>/s.exec(html)[1];
    };
    const count = (html, name) => html.split(`>${name}<`).length - 1;

    assert.equal((await card(plain)).split("Data Systems").length - 1, 1);
    assert.equal(count(await card(grouped), "Storage"), 1);
    assert.equal(count(await breadcrumb(plain), "Data Systems"), 1);
    assert.equal(count(await breadcrumb(grouped), "Storage"), 1);
  });
});
