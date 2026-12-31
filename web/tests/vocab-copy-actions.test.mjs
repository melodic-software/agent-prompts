import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { resolveFlowStageSlugs } from "../src/domain/vocabulary.ts";
import { startComponentServer } from "./component-server.mjs";
import { manifest } from "./support.mjs";

const rawBase = "https://raw.githubusercontent.com/org/repo/main";
const noop = () => {};

const stage = {
  order: 1,
  name: "Shape",
  goal: "Shape the work",
  roles: [],
  slugs: ["layout"],
  exitGate: "",
  isPrevis: false,
};
const flow = {
  id: "sample",
  path: "prompts/vocabulary/flows/sample.md",
  name: "Sample",
  summary: "",
  stages: [stage],
  modifiers: [
    { id: "first", label: "First", stages: [1], slugs: ["layout", "typography"] },
    { id: "second", label: "Second", stages: [1], slugs: ["typography", "color-design"] },
    { id: "elsewhere", label: "Elsewhere", stages: [2], slugs: ["game-feel"] },
  ],
};
const allModifierIds = new Set(["second", "first", "elsewhere"]);

const flowProps = {
  flows: [flow],
  activeFlow: flow,
  activeStage: 1,
  activeModifierIds: allModifierIds,
  vocabBySlug: new Map(manifest.vocabularies.map((v) => [v.slug, v])),
  selectedVocabSet: new Set(),
  rawBase,
  onBack: noop,
  onSelectFlow: noop,
  onSelectStage: noop,
  onToggleModifier: noop,
  onLoadStage: noop,
  onAddStage: noop,
  onCopyText: noop,
  onInspect: noop,
};

const doc = {
  ...manifest.vocabularies[0],
  title: "Sample",
  content: "# Sample\n\n## Anatomy\n\n- X-height\n- Ink traps (corner notches)",
};

function findElement(node, matches) {
  if (Array.isArray(node)) {
    return node.reduce((found, child) => found ?? findElement(child, matches), null);
  }
  if (!node?.props) return null;
  return matches(node.props) ? node : findElement(node.props.children, matches);
}

const findProps = (node, matches) => findElement(node, matches)?.props;

function Probe({ run }) {
  const tree = run.component(run.props);
  run.steps.shift()?.(tree);
  return tree;
}

function buttonMarkup(html, testId) {
  const found = html.match(/<button\b.*?<\/button>/gs)?.find((b) => b.includes(`"${testId}"`));
  assert.ok(found, `Expected a button with test id ${testId}`);
  return found;
}

test("resolveFlowStageSlugs keeps base slugs first and adds overlapping modifier slugs once", () => {
  assert.deepEqual(resolveFlowStageSlugs(flow, stage, allModifierIds), [
    "layout",
    "typography",
    "color-design",
  ]);
  assert.deepEqual(resolveFlowStageSlugs(flow, stage, new Set(["second"])), [
    "layout",
    "typography",
    "color-design",
  ]);
  assert.deepEqual(resolveFlowStageSlugs(flow, stage, new Set()), ["layout"]);
});

describe("vocabulary copy actions", () => {
  const loadComponent = startComponentServer();

  function renderWithSteps(component, props, steps) {
    const run = { component, props, steps: [...steps] };
    return renderToStaticMarkup(createElement(Probe, { run }));
  }

  async function renderSteps(name, props, steps = []) {
    const module = await loadComponent(name);
    return renderWithSteps(module[name], props, steps);
  }

  test("flow detail labels modifier slices by their first source and shows stage totals", async () => {
    const module = await loadComponent("VocabFlowStageFocus");
    const html = renderToStaticMarkup(createElement(module.VocabFlowDetail, flowProps));
    assert.equal(html.match(/Modifier: First</g)?.length, 1);
    assert.equal(html.match(/Modifier: Second</g)?.length, 1);
    assert.ok(!html.includes("Modifier: Elsewhere"));
    assert.equal(html.match(/>3 slices · ~[1-9][\d,]* tok</g)?.length, 2);
    assert.match(buttonMarkup(html, "flow-copy-link-btn"), /class="btn btn-secondary btn-sm"/);
    assert.match(buttonMarkup(html, "flow-copy-raw-url-btn"), /class="btn btn-quiet btn-sm"/);
    assert.match(
      buttonMarkup(html, "flow-copy-raw-url-btn"),
      /aria-label="Copy raw URL for prompts\/vocabulary\/flows\/sample\.md"/,
    );
    assert.match(html, /class="btn btn-secondary btn-sm"><svg[^>]*>.*?<\/svg> ?Copy Stage Brief</);
  });

  test("stage totals use the singular for a stage with one slice", async () => {
    const module = await loadComponent("VocabFlowStageFocus");
    const props = { ...flowProps, activeModifierIds: new Set() };
    const html = renderToStaticMarkup(createElement(module.VocabFlowDetail, props));
    assert.equal(html.match(/>1 slice · ~[1-9][\d,]* tok</g)?.length, 2);
  });

  test("copy stage brief marks its button copied only after the copy succeeds", async () => {
    const { VocabFlowDetail } = await loadComponent("VocabFlowStageFocus");
    let card;
    renderWithSteps(VocabFlowDetail, flowProps, [
      (tree) => {
        card = findElement(tree, (p) => p.stage);
      },
    ]);
    const messages = [];
    const copyBrief = (finishCopy) => {
      const onCopyText = (_text, message, onCopied) => {
        messages.push(message);
        finishCopy(onCopied);
      };
      return renderWithSteps(card.type, { ...card.props, onCopyText }, [
        (tree) => findProps(tree, (p) => p.label === "Copy Stage Brief").onClick(),
      ]);
    };
    assert.doesNotMatch(copyBrief(noop), /btn-copied/);
    assert.match(
      copyBrief((onCopied) => onCopied()),
      /btn-copied/,
    );
    assert.deepEqual(messages, Array(2).fill("Copied brief for Sample · Stage 1: Shape"));
  });

  test("the format of the selection bar changes the copy of the bar only", async () => {
    const requests = [];
    const [first, second] = manifest.vocabularies;
    const vocab = {
      allVocabs: manifest.vocabularies,
      allVocabPresets: [],
      selectedVocabs: [first],
      selectedVocabSet: new Set([first.slug]),
      vocabCopyMode: "urls",
      vocabMode: "flows",
      activeFlowModifiers: new Set(),
      activeFlowId: null,
    };
    const props = { manifest, vocab, refPin: "main", onCopy: (request) => requests.push(request) };
    await renderSteps("VocabularyView", props, [
      (tree) => {
        findProps(tree, (p) => p.onCopySingle).onCopySingle(second);
        findProps(tree, (p) => p.onCopySelected).onCopySelected();
      },
    ]);
    assert.deepEqual(requests, [
      { kind: "lists", slugs: [second.slug], format: "terms" },
      { kind: "lists", slugs: [first.slug], format: "urls" },
    ]);
  });

  test("the copy buttons of a list ask for their terms in the shown form, and mark themselves copied", async () => {
    const requests = [];
    const props = {
      doc,
      tickedTerms: ["anatomy:1"],
      onCopy(request, onCopied) {
        requests.push(request);
        onCopied();
      },
    };
    const copySection = (tree) => {
      const card = findProps(tree, (p) => p.onCopySection);
      card.onCopySection(card.section);
    };
    const html = await renderSteps("VocabInspectorSections", props, [copySection]);
    assert.match(
      html,
      /class="btn btn-quiet btn-sm btn-copied" aria-label="Copied Anatomy"><svg[^>]*>.*?<\/svg> ?Copied</,
    );

    const showTermsOnly = (tree) =>
      findProps(tree, (p) => p.testId === "vocab-display-mode").onChange("terms");
    const copySelected = (tree) => {
      const strip = findProps(tree, (p) => p.onCopyChecklist);
      strip.onCopySelected();
      strip.onCopyChecklist();
    };
    await renderSteps("VocabInspectorSections", props, [showTermsOnly, copySelected]);
    const section = {
      kind: "terms",
      slug: doc.slug,
      ids: ["anatomy:0", "anatomy:1"],
      shape: "section",
      termsOnly: false,
      order: "conceptual",
    };
    const selected = { ...section, ids: ["anatomy:1"], termsOnly: true };
    assert.deepEqual(requests, [
      section,
      { ...selected, shape: "terms" },
      { ...selected, shape: "checklist" },
    ]);
  });

  test("selection copy buttons stay disabled until a term is selected", async () => {
    const props = { doc, tickedTerms: [], onCopy: noop };
    const ticked = [];
    const idle = await renderSteps(
      "VocabInspectorSections",
      { ...props, onTickTerms: (ids) => ticked.push(ids) },
      [(tree) => findProps(tree, (p) => p.onToggleItem).onToggleItem("anatomy:0")],
    );
    assert.deepEqual(ticked, [["anatomy:0"]]);
    const selected = await renderSteps("VocabInspectorSections", {
      ...props,
      tickedTerms: ["anatomy:0", "no-longer-there:3"],
    });
    const primary = "vocab-copy-selected-btn";
    const secondary = "vocab-copy-checklist-btn";
    assert.match(buttonMarkup(idle, primary), /class="btn btn-primary btn-sm" disabled=""/);
    assert.match(buttonMarkup(idle, secondary), /class="btn btn-secondary btn-sm" disabled=""/);
    assert.doesNotMatch(buttonMarkup(selected, primary), /disabled/);
    assert.doesNotMatch(buttonMarkup(selected, secondary), /disabled/);
    assert.match(buttonMarkup(selected, primary), /Copy selected</);
    assert.match(buttonMarkup(selected, secondary), /Copy as checklist</);
  });

  test("orchestrate dialog copy button keeps the full-size primary style", async () => {
    const html = await renderSteps("VocabOrchestrateDialog", {
      open: true,
      docs: [doc],
      rawBase,
      onClose: noop,
      onCopyText: noop,
    });
    const button = buttonMarkup(html, "orch-copy-prompt-btn");
    assert.match(button, /class="btn btn-primary"/);
    assert.match(button, /data-main-copy/);
    assert.match(button, /Copy Orchestrate Prompt</);
  });
});
