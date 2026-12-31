import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { createElement, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { buildShareUrl } from "../src/domain/routing.ts";
import { createDefaultUniversalProfile } from "../src/domain/sources.ts";
import { startComponentServer } from "./component-server.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const manifest = JSON.parse(
  fs.readFileSync(path.join(root, "src/generated/manifest.json"), "utf8"),
);

function findProps(node, matches) {
  if (Array.isArray(node)) {
    return node.reduce((found, child) => found ?? findProps(child, matches), null);
  }
  if (!node?.props) return null;
  return matches(node.props) ? node.props : findProps(node.props.children, matches);
}

function typeInto(id, value) {
  return (tree) => findProps(tree, (props) => props.id === id).onChange({ target: { value } });
}

function Probe({ component, run }) {
  const [values, setValues] = useState({});
  const drafts = { values, write: (key, draft) => setValues({ ...values, [key]: draft }) };
  const tree = component({ drafts, ...run.props });
  run.props = { ...run.props, ...run.steps.shift()?.(tree) };
  return tree;
}

describe("rendered views", () => {
  const loadComponent = startComponentServer();

  async function render(name, props) {
    const module = await loadComponent(name);
    return renderToStaticMarkup(createElement(module[name], props));
  }

  async function renderSteps(name, initialProps, steps, file = name) {
    const module = await loadComponent(file);
    const run = { props: initialProps, steps: [...steps] };
    return renderToStaticMarkup(createElement(Probe, { component: module[name], run }));
  }

  test("typed profile changes outlive a change of the stored profile", async () => {
    const mine = {
      ...createDefaultUniversalProfile(),
      id: "custom-1",
      name: "Mine",
      builtin: false,
    };
    const saved = [];
    const props = {
      profiles: [mine],
      activeProfileId: mine.id,
      adapterSlugs: [],
      allVocabs: [],
      onClose() {},
      onSaveProfile: (profile) => saved.push([profile.name, profile.defaultScope]),
    };
    const submit = (tree) =>
      findProps(tree, (candidate) => candidate.onSubmit).onSubmit({
        preventDefault() {},
        nativeEvent: {},
      });
    const editThenImport = (tree) => {
      typeInto("pfName", "Edited")(tree);
      return { profiles: [{ ...mine, name: "Imported", defaultScope: "docs/" }] };
    };
    await renderSteps("ProfileDialog", props, [editThenImport, submit]);
    assert.deepEqual(saved, [["Edited", "docs/"]]);
  });

  test("a new profile is stored only when it is saved", async () => {
    const saved = [];
    const props = {
      profiles: [createDefaultUniversalProfile()],
      activeProfileId: "universal",
      adapterSlugs: [],
      allVocabs: [],
      onClose() {},
      onSaveProfile: (profile) => saved.push(profile.name),
    };
    const create = (tree) => findProps(tree, (candidate) => candidate.onCreate).onCreate();
    const html = await renderSteps("ProfileDialog", props, [create]);
    assert.match(html, /id="pfName"[^>]*value="New profile"/);
    assert.deepEqual(saved, []);
    const submit = (tree) =>
      findProps(tree, (candidate) => candidate.onSubmit).onSubmit({
        preventDefault() {},
        nativeEvent: {},
      });
    await renderSteps("ProfileDialog", props, [create, typeInto("pfName", "Mine"), submit]);
    assert.deepEqual(saved, ["Mine"]);
  });

  test("only Save and use changes the profile in use", async () => {
    const universal = createDefaultUniversalProfile();
    const mine = { ...universal, id: "custom-1", name: "Mine", builtin: false };
    const calls = [];
    const props = {
      profiles: [universal, mine],
      activeProfileId: "universal",
      adapterSlugs: [],
      allVocabs: [],
      onClose() {},
      onSaveProfile: (profile, options) => calls.push([profile.id, options.use]),
    };
    assert.doesNotMatch(await renderSteps("ProfileDialog", props, []), /Save and use/);
    const select = (tree) => findProps(tree, (candidate) => candidate.onCreate).onSelect(mine.id);
    const submit = (value) => (tree) =>
      findProps(tree, (candidate) => candidate.onSubmit).onSubmit({
        preventDefault() {},
        nativeEvent: { submitter: { getAttribute: () => value } },
      });
    const html = await renderSteps("ProfileDialog", props, [select]);
    assert.match(html, /<button type="submit" value="use"[^>]*>Save and use</);
    await renderSteps("ProfileDialog", props, [select, submit(null)]);
    await renderSteps("ProfileDialog", props, [select, submit("use")]);
    assert.deepEqual(calls, [
      ["custom-1", false],
      ["custom-1", true],
    ]);
  });

  test("a local prompt needs text in every required field", async () => {
    const isBlocked = async (changes) => {
      const fields = { lpTitle: "Title", lpSummary: "Summary", lpBody: "Body", ...changes };
      const steps = Object.entries(fields).map(([id, value]) => typeInto(id, value));
      const html = await renderSteps("LocalPromptDialog", { existing: null }, steps, "AuxDialogs");
      return /<button type="submit"[^>]* disabled=""/.test(html);
    };
    assert.equal(await isBlocked({}), false);
    for (const id of ["lpTitle", "lpSummary", "lpBody"]) {
      assert.equal(await isBlocked({ [id]: "  " }), true, id);
    }
  });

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
      buildShareUrl: (route) => buildShareUrl("https://example.test/app/", route),
    };
    const guide = await render("GuidesView", props);
    const rule = await render("RulesView", props);
    for (const html of [guide, rule]) {
      assert.match(html, /lines · 2\.0 KB<.*aria-pressed="true">Rendered<.*"false">Raw</);
      assert.ok(html.includes(`https://github.com/${manifest.repo}/blob/main/docs/other.md`));
      assert.match(
        html,
        /data-testid="doc-copy-link-btn"[^>]*aria-label="Copy link to One"[^>]*>.*Copy link/,
      );
      assert.match(
        html,
        /data-testid="doc-copy-raw-url-btn"[^>]*aria-label="Copy raw URL for docs\/one\.md \(for AI agents\)"[^>]*>.*Copy raw URL/,
      );
    }
    assert.match(guide, /id="guidesSearch".*"Guide reader".*"guide-title">One<.*>Sum<.*>Cat</);
    assert.match(guide, /data-testid="guides-doc-viewport"/);
    assert.match(
      rule,
      /id="rulesSearch".*"Rule viewer".*>One<.*>Grp<.*>Raw<.*>Bind it<.*Copy link.*Copy raw URL/,
    );
    assert.match(rule, /data-testid="rules-doc-viewport"/);
  });

  test("preview pane wires WAI-ARIA tablist, roving tabindex, and tabpanel linkage", async () => {
    const html = await render("PreviewPane", {
      manifest,
      assembledText: "# Title\n\nBody text",
      formats: {
        options: [
          ["compact", "Links"],
          ["inline", "Full text"],
        ],
        chosen: "compact",
      },
      refPin: "main",
      renderView: "rendered",
      filesMap: { "ROOT.md": { path: "prompts/ROOT.md", content: "# Root" } },
      docsByPath: new Map(),
      onOutputModeChange() {},
      onRenderViewChange() {},
      async onCopyText() {},
      onOpenDoc() {},
    });
    assert.match(html, /role="tablist" aria-label="Prompt view"/);
    const assembledTab =
      /<button id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="true"[^>]*aria-controls="([^"]+)"[^>]*tabindex="0"[^>]*>Assembled prompt<\/button>/.exec(
        html,
      );
    assert.ok(assembledTab, "expected active assembled tab with aria-controls and tabindex=0");
    const sourceTab =
      /<button id="([^"]+)"[^>]*role="tab"[^>]*aria-selected="false"[^>]*aria-controls="([^"]+)"[^>]*tabindex="-1"[^>]*>Source files/.exec(
        html,
      );
    assert.ok(sourceTab, "expected inactive source tab with aria-controls and tabindex=-1");
    const [, assembledTabId, assembledPanelId] = assembledTab;
    const [, sourceTabId, sourcePanelId] = sourceTab;
    assert.ok(
      html.includes(`id="${assembledPanelId}" role="tabpanel" aria-labelledby="${assembledTabId}"`),
      "expected assembled tabpanel linked to active tab",
    );
    assert.ok(
      html.includes(
        `id="${sourcePanelId}" role="tabpanel" aria-labelledby="${sourceTabId}" hidden=""`,
      ),
      "expected hidden source tabpanel linked to inactive tab",
    );
  });

  test("quick picker renders flat button options and omits aria-controls when empty", async () => {
    const sample = manifest.prompts[0];
    const withResults = await render("QuickPickerDialog", {
      open: true,
      prompts: [sample],
      selectedSlug: sample.slug,
      inComposer: true,
      onClose() {},
      onSelect() {},
    });
    assert.match(withResults, /aria-controls="pickerListbox"/);
    assert.match(withResults, /<div id="pickerListbox" role="listbox"/);
    assert.match(
      withResults,
      /<button id="picker-opt-([^"]+)" data-copy-slug="\1" type="button" role="option" aria-selected="true" tabindex="-1"/,
    );
    assert.doesNotMatch(withResults, /<li[^>]*role="option"/);

    const empty = await render("QuickPickerDialog", {
      open: true,
      prompts: [],
      selectedSlug: "",
      inComposer: false,
      onClose() {},
      onSelect() {},
    });
    assert.ok(!empty.includes("aria-controls="));
    assert.ok(!empty.includes('id="pickerListbox"'));
  });

  const vocab = { domains: [], allVocabs: [], selectedVocabSet: new Set(), domainFilter: "all" };

  test("the vocabulary list keeps its search field, density, and legacy scope pill", async () => {
    const props = { ...vocab, scope: "gone", search: "q", density: "compact", page: 1 };
    const html = await render("VocabAllListsView", props);
    assert.match(html, /<search class="vocab-toolbar"/);
    assert.match(html, /<label for="vocabSearch" class="sr-only">Search all vocabulary lists</);
    assert.match(html, /<input id="vocabSearch"[^>]*placeholder="Search all 0 lists[^>]*value="q"/);
    assert.ok(html.includes('<span class="search-kbd hide-mobile" aria-hidden="true">/</span>'));
    assert.match(html, /aria-pressed="false">Cards<.*aria-pressed="true">Compact</);
    assert.match(
      html,
      /data-testid="lists-copy-link-btn"[^>]*aria-label="Copy link to filtered vocabulary lists"[^>]*>.*Copy link/,
    );
    assert.match(html, /class="family-filter-row"/);
    assert.match(html, /family-pill active" aria-pressed="true"[^>]*>All families</);
    assert.match(html, /data-testid="legacy-scope-pill"[^>]*>Scope: gone ×</);
  });

  test("presets stay grouped by saved, cross-context, and context-local", async () => {
    const sampleDoc = manifest.vocabularies[0];
    const allPresets = [
      { id: "a", name: "A", summary: "", slugs: [sampleDoc.slug], domainSlug: "d" },
      { id: "b", name: "B", summary: "", slugs: [sampleDoc.slug], domainSlug: null },
      { id: "c", name: "C", summary: "", slugs: [sampleDoc.slug], domainSlug: "d", isCustom: true },
    ];
    const maps = { vocabBySlug: new Map([[sampleDoc.slug, sampleDoc]]), domainBySlug: new Map() };
    const props = {
      ...vocab,
      allVocabs: [sampleDoc],
      ...maps,
      allPresets,
      presetSearch: "",
      presetType: "all",
      activePresetId: "b",
      rawBase: "https://raw.githubusercontent.com/org/repo/main",
      shareUrlFor: (route) => buildShareUrl("https://example.test/app/", route),
    };
    const html = await render("VocabPresetsView", props);
    assert.match(html, />Saved Presets<.*>C<.*>Cross-Context Presets<.*>B<.*Local Presets<.*>A</);
    assert.match(html, /class="vocab-preset-card preset-highlight"[^>]*data-preset-id="b"/);
    assert.match(
      html,
      /data-testid="preset-copy-link-b"[^>]*aria-label="Copy link to B preset"[^>]*>.*Copy link/,
    );
    assert.match(
      html,
      /data-testid="preset-copy-raw-urls-b"[^>]*aria-label="Copy raw URLs for B slices \(for AI agents\)"[^>]*>.*Copy raw URLs/,
    );
    assert.ok(!html.includes('data-testid="preset-copy-link-c"'));
  });

  test("vocab inspector, domain detail, flows, and tray render copy link and raw URL controls", async () => {
    const domain = manifest.vocabDomains[0];
    const doc = manifest.vocabularies.find((v) => v.domainSlug === domain.slug);
    const flow = manifest.vocabFlows[0];
    const shareUrlFor = (route) => buildShareUrl("https://example.test/app/", route);
    const rawBase = "https://raw.githubusercontent.com/org/repo/main";
    const vocabBySlug = new Map(manifest.vocabularies.map((v) => [v.slug, v]));

    const inspectorHtml = await render("VocabInspector", {
      tickedTerms: [],
      doc: {
        ...doc,
        content:
          "# Top heading\n\n# Nested heading\n\n## Core Concepts\n\n- `Cache-Control` (uses `:focus-visible`)",
      },
      domain,
      allVocabs: [doc],
      vocabBySlug,
      inspectContext: null,
      vocabMode: "domains",
      activeDomain: domain,
      selectedVocabSet: new Set([doc.slug]),
      relatedGraph: new Map(),
      renderView: "rendered",
      rawBase,
      blobBase: "https://github.com/org/repo/blob/main",
      shareUrlFor,
      selectedShareSlugs: [doc.slug],
      docsByPath: new Map(),
      onBackToResults() {},
      onBackToDomains() {},
      onDrillDomain() {},
      onInspect() {},
      onToggleSelect() {},
      onCopySingle() {},
      onAttachSingle() {},
      onEditLocalVocab() {},
      onRenderViewChange() {},
      async onCopyText() {},
    });
    assert.match(
      inspectorHtml,
      /data-testid="vocab-copy-link-btn"[^>]*aria-label="Copy link to [^"]+"[^>]*>.*Copy link/,
    );
    assert.match(
      inspectorHtml,
      /data-testid="vocab-copy-raw-url-btn"[^>]*aria-label="Copy raw URL for [^"]+"[^>]*>.*Copy raw URL/,
    );
    assert.match(inspectorHtml, /class="vocab-section-card"/);
    assert.match(inspectorHtml, /<h3><label[^>]*>Core Concepts<\/label><\/h3>/);
    assert.match(inspectorHtml, /<code class="inline-code">Cache-Control<\/code>/);
    assert.match(inspectorHtml, /<code class="inline-code">:focus-visible<\/code>/);
    assert.doesNotMatch(inspectorHtml, /<h1[\s>]/);

    const proseInspectorHtml = await render("VocabInspector", {
      tickedTerms: [],
      doc: {
        ...doc,
        content: "# Top heading\n\n## Section\n\n### Part\n\nPlain summary without sections",
      },
      domain,
      allVocabs: [doc],
      vocabBySlug,
      inspectContext: null,
      vocabMode: "domains",
      activeDomain: domain,
      selectedVocabSet: new Set([doc.slug]),
      relatedGraph: new Map(),
      renderView: "rendered",
      rawBase,
      blobBase: "https://github.com/org/repo/blob/main",
      shareUrlFor,
      selectedShareSlugs: [doc.slug],
      docsByPath: new Map(),
      onBackToResults() {},
      onBackToDomains() {},
      onDrillDomain() {},
      onInspect() {},
      onToggleSelect() {},
      onCopySingle() {},
      onAttachSingle() {},
      onEditLocalVocab() {},
      onRenderViewChange() {},
      async onCopyText() {},
    });
    assert.match(proseInspectorHtml, /<h3[^>]*>Section<\/h3>.*<h4[^>]*>Part<\/h4>/s);
    assert.doesNotMatch(proseInspectorHtml, /<h1[\s>]/);

    const localInspectorHtml = await render("VocabInspector", {
      tickedTerms: [],
      doc: { ...doc, slug: "local-test", path: "", isLocal: true },
      domain: null,
      allVocabs: [],
      vocabBySlug: new Map(),
      inspectContext: null,
      vocabMode: "domains",
      activeDomain: null,
      selectedVocabSet: new Set(),
      relatedGraph: new Map(),
      renderView: "rendered",
      rawBase,
      blobBase: "https://github.com/org/repo/blob/main",
      shareUrlFor,
      docsByPath: new Map(),
      onBackToResults() {},
      onBackToDomains() {},
      onDrillDomain() {},
      onInspect() {},
      onToggleSelect() {},
      onCopySingle() {},
      onAttachSingle() {},
      onEditLocalVocab() {},
      onRenderViewChange() {},
      async onCopyText() {},
    });
    assert.ok(!localInspectorHtml.includes('data-testid="vocab-copy-link-btn"'));
    assert.ok(!localInspectorHtml.includes('data-testid="vocab-copy-raw-url-btn"'));

    const domainHtml = await render("VocabDomainDetail", {
      domain,
      domains: manifest.vocabDomains,
      allVocabs: [doc],
      vocabBySlug,
      selectedVocabSet: new Set(),
      relatedGraph: new Map(),
      domainOrder: new Map([[domain.slug, 0]]),
      domainPresetCount: 1,
      activeSubGroup: "all",
      scope: "all",
      onlySelected: false,
      search: "",
      density: "cards",
      rawBase,
      shareUrlFor,
      onBackToDomains() {},
      onDrillDomain() {},
      onSubGroupChange() {},
      onScopeChange() {},
      onOnlySelectedChange() {},
      onSearchChange() {},
      onDensityChange() {},
      onViewPresets() {},
      onOpenRecommend() {},
      onToggleSelect() {},
      onInspect() {},
      onCopySingle() {},
      async onCopyText() {},
    });
    assert.match(domainHtml, /<search class="vocab-toolbar"/);
    assert.match(
      domainHtml,
      /data-testid="domain-copy-link-btn"[^>]*aria-label="Copy link to [^"]+ domain"[^>]*>.*Copy link/,
    );
    assert.match(
      domainHtml,
      /data-testid="domain-copy-raw-url-btn"[^>]*aria-label="Copy raw URL for [^"]+"[^>]*>.*Copy raw URL/,
    );
    assert.match(domainHtml, /aria-live="polite"/);

    const flowsHtml = await render("VocabGuidedFlowsView", {
      flows: [flow],
      activeFlowId: flow.id,
      activeModifierIds: new Set(),
      vocabBySlug,
      selectedVocabSet: new Set(),
      rawBase,
      shareUrlFor,
      onModeChange() {},
      onSelectFlow() {},
      onToggleModifier() {},
      onLoadStage() {},
      onAddStage() {},
      onCopyStageBrief() {},
      async onCopyText() {},
      onInspect() {},
    });
    assert.match(
      flowsHtml,
      /data-testid="flow-copy-link-btn"[^>]*aria-label="Copy link to [^"]+ flow"[^>]*>.*Copy link/,
    );
    assert.match(flow.path, /^prompts\/vocabulary\/flows\/[a-z0-9-]+\.md$/);
    assert.match(
      flowsHtml,
      new RegExp(
        `data-testid="flow-copy-raw-url-btn"[^>]*aria-label="Copy raw URL for ${flow.path.replaceAll("/", "\\/").replaceAll(".", "\\.")}"[^>]*>.*Copy raw URL`,
      ),
    );

    const trayHtml = await render("VocabSelectionTray", {
      selectedVocabs: [doc],
      suggestions: [],
      copiedAction: false,
      copiedLink: false,
      shareableCount: 1,
      onCopyModeChange() {},
      onCopySelected() {},
      onCopyShareLink() {},
      onAttachToComposer() {},
      onSaveCustomPreset() {},
      onToggleSelect() {},
      onInspect() {},
      onClearSelection() {},
    });
    assert.match(
      trayHtml,
      /data-testid="tray-copy-link-btn"[^>]*aria-label="Copy link with 1 selected slices"[^>]*>.*Copy link/,
    );

    const localOnlyTrayHtml = await render("VocabSelectionTray", {
      selectedVocabs: [{ ...doc, slug: "local-only", isLocal: true }],
      suggestions: [],
      copiedAction: false,
      copiedLink: false,
      shareableCount: 0,
      onCopyModeChange() {},
      onCopySelected() {},
      onCopyShareLink: undefined,
      onAttachToComposer() {},
      onSaveCustomPreset() {},
      onToggleSelect() {},
      onInspect() {},
      onClearSelection() {},
    });
    assert.ok(!localOnlyTrayHtml.includes('data-testid="tray-copy-link-btn"'));

    const localDialogHtml = await render("LocalVocabDialog", {
      drafts: { values: {}, write() {} },
      open: true,
      existing: null,
      clusters: ["Custom"],
      onClose() {},
      onSave() {},
      onDelete() {},
    });
    assert.match(localDialogHtml, /id="lvSummary"[^>]*aria-describedby="lvSummaryHint"/);
    assert.match(localDialogHtml, /id="lvBody"[^>]*aria-describedby="lvBodyHint"/);

    const curatorHtml = await render("VocabCuratorDialog", {
      mode: "import",
      initialDomainSlug: null,
      domains: manifest.vocabDomains,
      allVocabs: [doc],
      hasExistingSelection: true,
      rawBase,
      onClose() {},
      onSwitchMode() {},
      async onCopyPrompt() {},
      onApplySlugs() {},
    });
    assert.match(curatorHtml, /id="curatorSlugInput"[^>]*aria-describedby="curatorSlugHint"/);
    assert.match(curatorHtml, /Replace selection \(0\)/);
  });

  test("VocabInspectorSections renders interactive section cards or returns empty without sections", async () => {
    const sampleDoc = manifest.vocabularies.find((v) => v.headings.length >= 2);
    const html = await render("VocabInspectorSections", {
      doc: sampleDoc,
      tickedTerms: [],
      onCopyText() {},
      onOrchestrateSelected() {},
    });
    assert.match(html, /class="vocab-section-card"/);
    assert.match(html, /class="count-pill tabular"/);
    assert.match(html, /Copy section/);
    assert.match(html, /With glosses/);
    assert.match(html, /Terms only/);
    assert.match(html, /Conceptual/);
    assert.match(html, /A–Z/);
    assert.match(html, /data-testid="vocab-orchestrate-selected-btn"[^>]*>Orchestrate</);

    const noSectionHtml = await render("VocabInspectorSections", {
      doc: { ...sampleDoc, content: "# Plain Doc\n\nJust prose without section headings." },
      tickedTerms: [],
      onCopyText() {},
    });
    assert.equal(noSectionHtml, "");
  });

  test("VocabGuidedFlowsView renders archetype landing when null and focused stage detail when active", async () => {
    const vocabBySlug = new Map(manifest.vocabularies.map((v) => [v.slug, v]));
    const baseProps = {
      flows: manifest.vocabFlows,
      activeModifierIds: new Set(),
      vocabBySlug,
      selectedVocabSet: new Set(),
      rawBase: "https://raw.githubusercontent.com/org/repo/main",
      onModeChange() {},
      onSelectFlow() {},
      onSelectStage() {},
      onToggleModifier() {},
      onLoadStage() {},
      onAddStage() {},
      onCopyStageBrief() {},
      onOrchestrateStage() {},
      async onCopyText() {},
      onInspect() {},
    };

    const landingHtml = await render("VocabGuidedFlowsView", {
      ...baseProps,
      activeFlowId: null,
      activeFlowStage: null,
    });
    assert.match(landingHtml, /class="flow-landing-grid"/);
    const landingCards = landingHtml.match(/class="flow-landing-card"/g) ?? [];
    assert.equal(landingCards.length, manifest.vocabFlows.length);
    assert.ok(!landingHtml.includes("flow-stepper"));

    const detailHtml = await render("VocabGuidedFlowsView", {
      ...baseProps,
      activeFlowId: "web-application",
      activeFlowStage: 1,
    });
    assert.match(detailHtml, /class="flow-detail-topbar"/);
    assert.match(detailHtml, /class="flow-stepper"/);
    assert.match(detailHtml, /← All Flows/);
    assert.match(detailHtml, /data-testid="flow-stage-1"/);
    assert.match(detailHtml, /Cheap Pre-Vis Gate/);
    assert.match(detailHtml, /data-testid="flow-orchestrate-stage-btn"[^>]*>Orchestrate Stage</);
  });

  test("VocabAllListsView renders macro family pills, universal/selected toggles, and hides legacy scope wall", async () => {
    const vocabBySlug = new Map(manifest.vocabularies.map((v) => [v.slug, v]));
    const domainOrder = new Map(manifest.vocabDomains.map((d, i) => [d.slug, i]));
    const baseProps = {
      domains: manifest.vocabDomains,
      allVocabs: manifest.vocabularies,
      localCount: 0,
      vocabBySlug,
      selectedVocabSet: new Set(),
      relatedGraph: new Map(),
      domainOrder,
      domainFilter: "all",
      familyFilter: "all",
      universalOnly: false,
      scope: "all",
      onlySelected: false,
      search: "",
      sort: "tier",
      density: "cards",
      page: 1,
      onDomainFilterChange() {},
      onFamilyFilterChange() {},
      onUniversalOnlyChange() {},
      onScopeChange() {},
      onOnlySelectedChange() {},
      onSearchChange() {},
      onSortChange() {},
      onDensityChange() {},
      onPageChange() {},
      onToggleSelect() {},
      onInspect() {},
      onCopySingle() {},
    };

    const html = await render("VocabAllListsView", baseProps);
    assert.match(html, /class="family-filter-row"/);
    assert.match(html, /data-testid="family-pill-all"[^>]*>All families</);
    assert.match(html, /class="family-dot" data-family="product-experience"/);
    assert.match(html, /class="family-dot" data-family="software-craft"/);
    assert.match(html, /class="family-dot" data-family="platform-infrastructure"/);
    assert.match(html, /class="family-dot" data-family="creative-media"/);
    assert.match(html, /class="filter-divider"/);
    assert.match(html, /data-testid="universal-only-pill"[^>]*>Universal only</);
    assert.match(html, /data-testid="selected-only-pill"[^>]*>Selected only \(0\)</);
    assert.ok(!html.includes("scope-pill"));
    assert.ok(!html.includes('data-testid="legacy-scope-pill"'));

    const legacyHtml = await render("VocabAllListsView", { ...baseProps, scope: "Web" });
    assert.match(legacyHtml, /data-testid="legacy-scope-pill"[^>]*>Scope: Web ×</);
  });

  test("VocabOrchestrateDialog renders controls, live preview, and copy prompt action", async () => {
    const sampleDoc = manifest.vocabularies[0];
    const html = await render("VocabOrchestrateDialog", {
      open: true,
      docs: [sampleDoc],
      rawBase: "https://raw.githubusercontent.com/org/repo/main",
      titleLabel: "Web Application · Stage 1",
      onClose() {},
      onCopyText() {},
    });
    assert.match(html, /class="orch-dialog-grid"/);
    assert.match(html, /Tracker Mode/);
    assert.match(html, /Execution Mode/);
    assert.match(html, /Design System Posture/);
    assert.match(html, /class="orch-preview"/);
    assert.match(html, /Copy Orchestrate Prompt/);
  });

  test("CardsView renders lifecycle sequence, anytime controls, and sticky combine tray", async () => {
    const selected = [manifest.cards[0].slug, manifest.cards.at(-1).slug];
    const html = await render("CardsView", {
      cards: manifest.cards,
      state: {
        stageFilter: "all",
        setStageFilter() {},
        search: "",
        setSearch() {},
        selectedSlugs: selected,
        ownRules: { included: true, saving: { state: "saved", at: null } },
        temporaryRules: "",
        setTemporaryRules() {},
        toggleSelect() {},
        clearSelection() {},
        clearFilters() {},
        applyCardsRoute() {},
        currentCardsRoute: { kind: "cards", stage: "all", sel: selected },
      },
      combined: {
        text: "one two three",
        parts: [
          { kind: "prompt", title: null },
          { kind: "cards", titles: ["A", "B"] },
          { kind: "own-rules", included: true, lines: 130 },
        ],
      },
      buildShareUrl: (route) => buildShareUrl("https://example.test/app/", route),
      onCopy() {},
      onCopyText() {},
      onOpenDoc() {},
    });
    assert.match(html, /Injectable prompt cards/);
    assert.match(html, /Lifecycle sequence \(0 Discover/);
    assert.match(html, /Anytime session controls/);
    assert.match(html, /data-testid="cards-stage-all"/);
    assert.match(html, /data-testid="cards-stage-anytime"/);
    assert.match(html, /data-testid="cards-tray"/);
    assert.match(html, /2 cards · own rules, 130 lines · 3w/);
    assert.match(html, /data-testid="copy-combined-cards" data-main-copy=""/);
    assert.match(html, /Deep ref/);
  });
});
