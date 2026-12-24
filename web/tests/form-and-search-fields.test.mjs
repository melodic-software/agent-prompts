import assert from "node:assert/strict";
import path from "node:path";
import { after, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { createServer } from "vite";

import { findRuleDocByRoutePath, parseHashRoute } from "../src/domain/routing.ts";
import { createDefaultUniversalProfile } from "../src/domain/sources.ts";
import { manifest } from "./support.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

function Probe({ component, run }) {
  const tree = component(run.props);
  run.step?.(tree);
  run.step = null;
  return tree;
}

function findById(node, id) {
  if (Array.isArray(node)) return node.reduce((hit, child) => hit ?? findById(child, id), null);
  if (!node?.props) return null;
  if (node.props.id !== id) return findById(node.props.children, id);
  return typeof node.type === "function" ? findById(node.type(node.props), id) : node.props;
}

describe("form and search fields", () => {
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

  async function load(file, name = file) {
    return (await server.ssrLoadModule(`/src/components/${file}.tsx`))[name];
  }

  const railProps = { items: [], activeSlug: "", onSearchChange() {}, onSelectPrompt() {} };

  test("the prompt rail empty state quotes the trimmed query and offers to clear it", async () => {
    const ComposerRail = await load("ComposerRail");
    const blank = renderToStaticMarkup(createElement(ComposerRail, { ...railProps, search: " " }));
    assert.ok(
      blank.includes(
        '<div class="empty-state" role="status" aria-live="polite"><span>No prompts available.</span></div>',
      ),
    );
    const missed = renderToStaticMarkup(
      createElement(ComposerRail, { ...railProps, search: " zz " }),
    );
    assert.ok(
      missed.includes(
        '<div class="empty-state" role="status" aria-live="polite"><span>No prompts match &quot;zz&quot;.</span><button type="button" class="btn btn-secondary btn-sm">Clear filter</button></div>',
      ),
    );
  });

  const pickerProps = {
    open: true,
    prompts: manifest.prompts.slice(0, 2),
    selectedSlug: "",
    inComposer: false,
    showDeprecated: true,
    onClose() {},
    onSelect() {},
  };

  test("the quick picker input is a labeled combobox that tracks the highlighted option", async () => {
    const QuickPickerDialog = await load("QuickPickerDialog");
    const html = renderToStaticMarkup(createElement(QuickPickerDialog, pickerProps));
    const input = /<input[^>]*>/.exec(html)?.[0] ?? "";
    for (const attribute of [
      'id="pickerSearchInput"',
      'type="search"',
      'role="combobox"',
      'aria-expanded="true"',
      'aria-controls="pickerListbox"',
      'aria-autocomplete="list"',
      `aria-activedescendant="picker-opt-${pickerProps.prompts[0].slug}"`,
      'autoComplete="off"',
      'spellCheck="false"',
      'class="input"',
      'placeholder="Type to jump to any prompt…"',
    ]) {
      assert.ok(input.includes(attribute), `${attribute} missing from ${input}`);
    }
    assert.match(html, /<label for="pickerSearchInput" class="sr-only">Filter prompts<\/label>/);

    const empty = renderToStaticMarkup(
      createElement(QuickPickerDialog, { ...pickerProps, prompts: [] }),
    );
    assert.match(empty, /aria-expanded="false"/);
    assert.doesNotMatch(empty, /aria-activedescendant/);
    assert.match(empty, /aria-live="polite"><span>No prompts available\.<\/span><\/div>/);
  });

  test("profile defaults keep the id, label, hint, options, and patch of every field", async () => {
    const ProfileDefaultsFields = await load("ProfileFormFields", "ProfileDefaultsFields");
    const changes = [];
    const draft = createDefaultUniversalProfile();
    const props = {
      draft,
      adapterSlugs: ["codex"],
      allVocabs: [],
      readOnly: false,
      locked: false,
      onChange: (next) => changes.push(next),
    };
    const html = renderToStaticMarkup(createElement(ProfileDefaultsFields, props));
    const select = (id, label, options) =>
      `<div class="field"><label class="field-label" for="${id}">${label}</label><select id="${id}" class="select">${options
        .map(
          ([value, text], index) =>
            `<option value="${value}"${index === 0 ? ' selected=""' : ""}>${text}</option>`,
        )
        .join("")}</select></div>`;
    assert.ok(
      html.includes(
        select("pfHarness", "Default harness adapter", [
          ["auto", "Auto (smart detection)"],
          ["codex", "codex"],
        ]),
      ),
    );
    assert.ok(
      html.includes(
        select("pfOutput", "Default copy format", [
          ["compact", "Compact URLs (recommended)"],
          ["inline", "Inline (modular)"],
          ["task-only", "Task only"],
        ]),
      ),
    );
    assert.match(
      html,
      /for="pfDelivery">Default delivery mode<\/label><select id="pfDelivery" class="select"><option value="([^"]+)"[^>]*>\1</,
    );
    assert.match(
      html,
      /for="pfContext">Default context loading<\/label><select id="pfContext" class="select"><option value="([^"]+)"[^>]*>\1</,
    );
    for (const [id, label, hint] of [
      ["pfStage", "Default lifecycle stage", "Custom saved from Session defaults"],
      ["pfScope", "Default scope", "Optional — blank infers"],
      ["pfUrl", "Public raw overrides URL", "Optional"],
      ["pfBody", "Overrides Markdown", "Injected into ## Overrides"],
    ]) {
      assert.ok(
        html.includes(
          `<div class="field-label"><label for="${id}">${label}</label><span id="${id}-hint" class="field-hint">${hint}</span></div>`,
        ),
        `hinted label for ${id}`,
      );
      assert.ok(html.includes(`aria-describedby="${id}-hint"`), `description of ${id}`);
    }

    const step = (tree) => {
      for (const id of ["pfDelivery", "pfContext", "pfHarness", "pfOutput"]) {
        findById(tree, id).onChange({ target: { value: `${id}-value` } });
      }
    };
    const run = { props, step };
    renderToStaticMarkup(createElement(Probe, { component: ProfileDefaultsFields, run }));
    assert.deepEqual(changes, [
      { ...draft, deliveryMode: "pfDelivery-value" },
      { ...draft, contextLoading: "pfContext-value" },
      { ...draft, harness: "pfHarness-value" },
      { ...draft, outputMode: "pfOutput-value" },
    ]);
  });
});

describe("route lookups", () => {
  const [domain] = manifest.vocabDomains;
  const doc = manifest.vocabularies.find((v) => v.domainSlug !== domain.slug);

  test("vocabulary slice paths resolve or name what was not found", () => {
    const parse = (hash) => {
      const { route, notice } = parseHashRoute(hash, manifest);
      return [route.kind, route.domainSlug, route.sliceSlug, notice];
    };
    assert.deepEqual(
      [
        `#/vocabulary/${domain.slug}`,
        `#/vocabulary/${doc.slug}`,
        `#/vocabulary/${domain.slug}/${doc.slug}`,
        "#/vocabulary/nope",
        "#/vocabulary/nope/nada",
        `#/vocabulary/${domain.slug}/nope`,
        `#/vocabulary/${domain.slug}/${doc.slug}/extra`,
      ].map(parse),
      [
        ["vocab-domains", domain.slug, undefined, null],
        ["vocab-slice", doc.domainSlug, doc.slug, null],
        ["vocab-slice", doc.domainSlug, doc.slug, null],
        ["vocab-domains", null, undefined, 'Vocabulary "nope" was not found. Showing all domains.'],
        [
          "vocab-domains",
          null,
          undefined,
          'Vocabulary "nope/nada" was not found. Showing all domains.',
        ],
        [
          "vocab-domains",
          domain.slug,
          undefined,
          `Vocabulary "nope" was not found in ${domain.slug}. Showing domain.`,
        ],
        [
          "vocab-domains",
          domain.slug,
          undefined,
          `Vocabulary "${doc.slug}/extra" was not found in ${domain.slug}. Showing domain.`,
        ],
      ],
    );
  });

  test("rule documents resolve by path, id, or prompts-relative path", () => {
    const rule = { id: "rule-id", path: "prompts/rules/a.md" };
    for (const key of ["/prompts/rules/a.md/", "rules/a.md", "rule-id"]) {
      assert.equal(findRuleDocByRoutePath([rule], key), rule, key);
    }
    assert.equal(findRuleDocByRoutePath([rule], "a.md"), null);
    assert.equal(findRuleDocByRoutePath([rule], "/"), null);
  });
});
