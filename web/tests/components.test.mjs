import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "src/generated/manifest.json"), "utf8"),
);

describe("rendered views", () => {
  let server;

  before(async () => {
    server = await createServer({
      root,
      configFile: false,
      appType: "custom",
      optimizeDeps: { noDiscovery: true },
      server: { middlewareMode: true, hmr: false, ws: false, watch: null },
    });
  });
  after(() => server.close());

  async function render(name, props) {
    const module = await server.ssrLoadModule(`/src/components/${name}.tsx`);
    return renderToStaticMarkup(createElement(module[name], props));
  }

  test("doc readers keep their labels, actions, and links", async () => {
    const file = { title: "One", path: "docs/one.md", bytes: 2048, content: "[other](other.md)" };
    const guides = [{ ...manifest.guides[0], ...file, summary: "Sum", category: "Cat" }];
    const bindAction = { type: "use-adapter", slug: "x", label: "Bind it" };
    const rulesDocs = [{ ...manifest.rulesDocs[0], ...file, group: "Grp", bindAction }];
    const props = {
      manifest: { ...manifest, guides, rulesDocs },
      refPin: "main",
      renderView: "rendered",
      search: "",
      docsByPath: new Map(),
    };
    const guide = await render("GuidesView", props);
    const rule = await render("RulesView", props);
    for (const html of [guide, rule]) {
      assert.match(html, /lines · 2\.0 KB<.*aria-pressed="true">Rendered<.*"false">Raw</);
      assert.ok(html.includes(`https://github.com/${manifest.repo}/blob/main/docs/other.md`));
    }
    assert.match(guide, /id="guidesSearch".*"Guide reader".*"guide-title">One<.*>Sum<.*>Cat</);
    assert.match(guide, /data-testid="guides-doc-viewport"/);
    assert.match(rule, /id="rulesSearch".*"Rule viewer".*>One<.*>Grp<.*>Raw<.*>Bind it<.*Copy URL/);
    assert.match(rule, /data-testid="rules-doc-viewport"/);
  });

  const vocab = { domains: [], allVocabs: [], selectedVocabSet: new Set(), domainFilter: "all" };

  test("the vocabulary list keeps its search field, density, and scope fallback", async () => {
    const props = { ...vocab, scope: "gone", search: "q", density: "compact", page: 1 };
    const html = await render("VocabAllListsView", props);
    assert.match(html, /<label for="vocabSearch" class="sr-only">Search all vocabulary lists</);
    assert.match(html, /<input id="vocabSearch"[^>]*placeholder="Search all 0 lists[^>]*value="q"/);
    assert.ok(html.includes('<span class="search-kbd hide-mobile">/</span>'));
    assert.match(html, /aria-pressed="false">Cards<.*aria-pressed="true">Compact</);
    assert.match(html, /scope-pill active" aria-pressed="true">All scopes</);
  });

  test("presets stay grouped by saved, cross-context, and context-local", async () => {
    const allPresets = [
      { id: "a", name: "A", summary: "", slugs: [], domainSlug: "d" },
      { id: "b", name: "B", summary: "", slugs: [], domainSlug: null },
      { id: "c", name: "C", summary: "", slugs: [], domainSlug: "d", isCustom: true },
    ];
    const maps = { vocabBySlug: new Map(), domainBySlug: new Map() };
    const props = { ...vocab, ...maps, allPresets, presetSearch: "", presetType: "all" };
    const html = await render("VocabPackagesView", props);
    assert.match(html, />Saved Presets<.*>C<.*>Cross-Context Presets<.*>B<.*Local Presets<.*>A</);
  });
});
