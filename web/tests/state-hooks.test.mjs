import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { after, afterEach, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { createElement, act as reactAct, useState } from "react";

import { ruleDocToRoutePath, serializeRoute } from "../src/domain/routing.ts";
import { createDefaultUniversalProfile } from "../src/domain/sources.ts";

async function act(callback) {
  return reactAct(async () => callback());
}

const testDir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(
  fs.readFileSync(path.resolve(testDir, "../src/generated/manifest.json"), "utf8"),
);
const [FIRST, SECOND, THIRD] = manifest.vocabularies.map((doc) => doc.slug);

class FakeElement extends EventTarget {
  nodeType = 1;
  nodeName = "DIV";
  tagName = "DIV";
  namespaceURI = "http://www.w3.org/1999/xhtml";
  dataset = {};
  classList = { add() {}, remove() {} };

  constructor(ownerDocument) {
    super();
    this.ownerDocument = ownerDocument;
  }
}

class BubblingElement extends FakeElement {
  parentNode = null;
  listeners = new Map();

  addEventListener(type, fn) {
    const set = this.listeners.get(type) ?? new Set();
    set.add(fn);
    this.listeners.set(type, set);
  }

  removeEventListener(type, fn) {
    this.listeners.get(type)?.delete(fn);
  }

  dispatchEvent(event) {
    Object.defineProperty(event, "target", { configurable: true, value: this });
    for (let node = this; node; node = node.parentNode) {
      for (const fn of node.listeners?.get(event.type) ?? []) fn(event);
      if (!event.bubbles) break;
    }
    return !event.defaultPrevented;
  }
}

function Probe({ useHook, result }) {
  result.current = useHook();
  return null;
}

function createFakes() {
  const store = new Map();
  const document = new FakeElement(null);
  document.nodeType = 9;
  document.nodeName = "#document";
  document.documentElement = new FakeElement(document);
  const window = new EventTarget();
  window.document = document;
  window.HTMLIFrameElement = class {};
  window.setTimeout = (...args) => setTimeout(...args);
  window.clearTimeout = (id) => clearTimeout(id);
  return {
    document,
    window,
    localStorage: {
      getItem: (key) => store.get(key) ?? null,
      setItem: (key, value) => store.set(key, value),
    },
    requestAnimationFrame: (callback) => callback(),
    IS_REACT_ACT_ENVIRONMENT: true,
  };
}

describe("state hooks", () => {
  const originals = {};
  const fakes = createFakes();
  const roots = [];
  let viteEnvHook;
  let createRoot;
  let loadPersistedState;
  let useAppState;
  let useProfilesState;
  let useToast;
  let useVocabularyState;
  let uiHooks;

  before(async () => {
    for (const [name, value] of Object.entries(fakes)) {
      originals[name] = Object.getOwnPropertyDescriptor(globalThis, name);
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }
    viteEnvHook = registerHooks({
      load(url, context, nextLoad) {
        const loaded = nextLoad(url, context);
        if (!url.includes("/src/state/")) return loaded;
        const source = String(loaded.source).replaceAll("import.meta.env", "({})");
        return { ...loaded, source };
      },
    });
    ({ createRoot } = await import("react-dom/client"));
    ({ loadPersistedState } = await import("../src/state/storage.ts"));
    ({ useAppState } = await import("../src/state/useAppState.ts"));
    ({ useProfilesState } = await import("../src/state/useProfilesState.ts"));
    ({ useToast } = await import("../src/state/useToast.ts"));
    ({ useVocabularyState } = await import("../src/state/useVocabularyState.ts"));
    uiHooks = await import("../src/state/uiHooks.ts");
  });

  afterEach(() =>
    act(() => {
      for (const root of roots.splice(0)) root.unmount();
    }),
  );

  after(() => {
    viteEnvHook.deregister();
    for (const [name, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });

  async function renderHook(useHook) {
    const result = {};
    const root = createRoot(new FakeElement(fakes.document));
    roots.push(root);
    await act(() => root.render(createElement(Probe, { useHook, result })));
    return result;
  }

  async function renderVocabulary(options = {}) {
    const toasts = [];
    const hook = await renderHook(() =>
      useVocabularyState({
        manifest,
        initialLocalVocabs: [],
        initialCustomPresets: [],
        showToast: (message) => toasts.push(message),
        ...options,
      }),
    );
    return { hook, toasts };
  }

  function navigationState(vocab) {
    return {
      mode: vocab.vocabMode,
      domain: vocab.activeDomainSlug,
      subGroup: vocab.activeSubGroup,
      scope: vocab.vocabScope,
      search: vocab.vocabSearch,
      onlySelected: vocab.vocabOnlySelected,
      page: vocab.vocabPage,
      inspecting: vocab.inspectingVocabId,
      context: vocab.inspectContext,
      allDomainFilter: vocab.allDomainFilter,
    };
  }

  async function dirtyFilters(hook) {
    await act(() => {
      hook.current.setAllDomainFilter("local");
      hook.current.setActiveSubGroup("Some group");
      hook.current.setVocabScope("Web");
      hook.current.setVocabSearch("term");
      hook.current.setVocabOnlySelected(true);
      hook.current.setInspectingVocabId(FIRST, { sourceLabel: "Here", slugs: [FIRST] });
      hook.current.setVocabPage(4);
    });
  }

  const RESET_FILTERS = {
    mode: "domains",
    subGroup: "all",
    scope: "all",
    search: "",
    onlySelected: false,
    page: 1,
    inspecting: null,
    context: null,
    allDomainFilter: "local",
  };

  test("doc links and card clicks reset the same filters when they open a domain", async () => {
    const { hook } = await renderVocabulary();

    await dirtyFilters(hook);
    await act(() => hook.current.openVocabDoc("__index__"));
    assert.deepEqual(navigationState(hook.current), { ...RESET_FILTERS, domain: null });

    await dirtyFilters(hook);
    await act(() => hook.current.openVocabDoc("domain:security"));
    assert.deepEqual(navigationState(hook.current), { ...RESET_FILTERS, domain: "security" });

    await dirtyFilters(hook);
    await act(() => hook.current.drillIntoDomain("security", "Core"));
    assert.deepEqual(navigationState(hook.current), {
      ...RESET_FILTERS,
      domain: "security",
      subGroup: "Core",
    });
  });

  test("leaving or replacing an inspected list clears its context", async () => {
    const { hook } = await renderVocabulary();
    const context = { sourceLabel: "Here", slugs: [FIRST] };
    const inspectFirst = () => act(() => hook.current.setInspectingVocabId(FIRST, context));

    await inspectFirst();
    await act(() => hook.current.openVocabDoc(SECOND));
    assert.equal(hook.current.inspectingVocabId, SECOND);
    assert.equal(hook.current.inspectContext, null);

    for (const leave of [
      () => hook.current.openVocabDoc("__flows__", manifest.vocabFlows[1].id),
      () => hook.current.openPresetsForDomain("security"),
      () => hook.current.setVocabMode("all"),
    ]) {
      await inspectFirst();
      assert.equal(hook.current.inspectContext, context);
      await act(leave);
      assert.equal(hook.current.inspectingVocabId, null);
      assert.equal(hook.current.inspectContext, null);
    }
    assert.equal(hook.current.activeFlowId, manifest.vocabFlows[1].id);
  });

  test("selection changes keep known slugs once and in order", async () => {
    const { hook, toasts } = await renderVocabulary();
    await act(() => hook.current.applyPreset([SECOND, "missing", SECOND], "Pair"));
    assert.deepEqual(hook.current.selectedVocabIds, [SECOND]);
    await act(() => hook.current.addPresetToSelection([FIRST, SECOND]));
    assert.deepEqual(hook.current.selectedVocabIds, [SECOND, FIRST]);
    await act(() => hook.current.applyImportedSlugs([THIRD, FIRST], true));
    assert.deepEqual(hook.current.selectedVocabIds, [SECOND, FIRST, THIRD]);
    await act(() => hook.current.applyImportedSlugs(["missing"]));
    assert.deepEqual(hook.current.selectedVocabIds, [SECOND, FIRST, THIRD]);
    assert.deepEqual(toasts, [
      'Selected "Pair" (1 slices)',
      "Added 2 slices to selection",
      "Added 2 imported slices",
    ]);
  });

  test("startup and backup import keep the same saved presets", async () => {
    const presets = [
      { id: "a", name: "A", summary: "", slugs: [FIRST, "missing"], domainSlug: null },
      { id: "b", name: "B", summary: "", slugs: ["missing"], domainSlug: null },
    ];
    const expected = [{ ...presets[0], slugs: [FIRST] }];
    const { hook } = await renderVocabulary({ initialCustomPresets: presets });
    assert.deepEqual(hook.current.customVocabPresets, expected);
    await act(() => hook.current.importVocabBackup(undefined, []));
    assert.deepEqual(hook.current.customVocabPresets, []);
    await act(() => hook.current.importVocabBackup(undefined, presets));
    assert.deepEqual(hook.current.customVocabPresets, expected);
  });

  test("saved presets and local lists get slugs from their names", async () => {
    const { hook } = await renderVocabulary();
    await act(() => hook.current.saveCustomPreset(" My Preset! ", [FIRST, "missing"]));
    await act(() => hook.current.saveCustomPreset("!!!", [FIRST]));
    const [named, unnamed] = hook.current.customVocabPresets;
    assert.match(named.id, /^custom-my-preset-\d+$/);
    assert.deepEqual(named.slugs, [FIRST]);
    assert.match(unnamed.id, /^custom-package-\d+$/);

    const payload = { existingSlug: null, title: "My List", cluster: "", summary: "", body: "- a" };
    await act(() => hook.current.saveLocalVocab(payload));
    const localSlug = hook.current.inspectingVocabId;
    assert.match(localSlug, /^local-my-list-\d+$/);
    await act(() => hook.current.deleteLocalVocab(localSlug));
    assert.equal(hook.current.inspectingVocabId, null);
    assert.deepEqual(hook.current.localVocabs, []);
  });

  test("two local lists with the same title keep separate slugs", async (t) => {
    t.mock.timers.enable({ apis: ["Date"], now: 5000 });
    const { hook } = await renderVocabulary();
    const payload = { existingSlug: null, title: "Twin", cluster: "", summary: "", body: "- a" };
    await act(() => hook.current.saveLocalVocab(payload));
    t.mock.timers.tick(1000);
    await act(() => hook.current.saveLocalVocab(payload));
    const [first, second] = hook.current.localVocabs;
    assert.notEqual(first.slug, second.slug);
  });

  test("a failed copy says so and does not report success", async (t) => {
    const hook = await renderHook(() => useAppState(manifest));
    let copied = true;
    let confirmations = 0;
    const added = {
      createElement: () => ({ style: {}, setAttribute() {}, select() {} }),
      body: { appendChild() {}, removeChild() {} },
      execCommand: () => copied,
    };
    Object.assign(fakes.document, added);
    t.after(() => {
      for (const name of Object.keys(added)) delete fakes.document[name];
    });
    const copy = () => act(() => hook.current.copyText("text", "Copied it", () => confirmations++));

    await copy();
    assert.equal(hook.current.toast.message, "Copied it");
    assert.equal(confirmations, 1);
    copied = false;
    await copy();
    assert.equal(hook.current.toast.message, "Could not copy to the clipboard");
    assert.equal(confirmations, 1);
  });

  test("hiding the tab over a hovered toast does not shorten it", async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout", "Date"] });
    const hook = await renderHook(() => useToast());
    const setHidden = (hidden) => {
      fakes.document.hidden = hidden;
      fakes.document.dispatchEvent(new Event("visibilitychange"));
    };
    const tick = (ms) => act(() => t.mock.timers.tick(ms));

    await act(() => hook.current.showToast("Saved"));
    await tick(1000);
    hook.current.onMouseEnter();
    await tick(1000);
    setHidden(true);
    setHidden(false);
    hook.current.onMouseLeave();
    await tick(1199);
    assert.equal(hook.current.visible, true);
    await tick(1);
    assert.equal(hook.current.visible, false);
  });

  test("new, attached, and bound items open the Composer", async () => {
    const hook = await renderHook(() => useAppState(manifest));
    const leaveComposer = () =>
      act(() => {
        hook.current.setNav("rules");
        hook.current.setView("catalog");
      });
    const payload = {
      existingSlug: null,
      title: "My Prompt",
      category: "Local",
      slot: "Task",
      summary: "",
      body: "Do {{THING}}",
    };

    for (const open of [
      () => hook.current.attachVocabsToComposer([FIRST, "missing", FIRST]),
      () => hook.current.applyRuleBindAction({ type: "use-adapter", slug: "codex", label: "" }),
      () => hook.current.applyRuleBindAction({ type: "open-prompt", slug: "x", label: "" }),
      () => hook.current.saveLocalPrompt(payload),
    ]) {
      await leaveComposer();
      await act(open);
      assert.equal(hook.current.nav, "prompts");
      assert.equal(hook.current.view, "composer");
    }
    assert.deepEqual(hook.current.sessionOverrides.vocabs, [FIRST]);
    assert.equal(hook.current.sessionOverrides.harness, "codex");
    assert.match(hook.current.selectedSlug, /^local-my-prompt-\d+$/);

    await act(() => hook.current.saveSessionToProfile());
    assert.deepEqual(hook.current.universalProfile.defaultVocabs, [FIRST]);
  });

  test("doc links clear the target search and a new search returns to the first page", async () => {
    const hook = await renderHook(() => useAppState(manifest));
    await act(() => {
      hook.current.setRuleSearch("zzz");
      hook.current.setGuidesSearch("zzz");
      hook.current.setPage(2);
    });
    await act(() => hook.current.openDoc("rules", manifest.rulesDocs[1].id));
    assert.equal(hook.current.ruleSearch, "");
    assert.equal(hook.current.guidesSearch, "zzz");
    await act(() => hook.current.openDoc("guides", manifest.guides[0].slug));
    assert.equal(hook.current.guidesSearch, "");
    await act(() => hook.current.setSearch("a"));
    assert.equal(hook.current.page, 1);
  });

  test("saved state is serialized only when a saved field changes", async (t) => {
    const hook = await renderHook(() => useAppState(manifest));
    const stringify = t.mock.method(JSON, "stringify");
    const countStateWrites = () =>
      stringify.mock.calls.filter(({ arguments: [value] }) => value?.localVocabs).length;
    await act(() => hook.current.setSearch("a"));
    assert.equal(countStateWrites(), 0);
    await act(() => hook.current.togglePin("review-code"));
    assert.equal(countStateWrites(), 1);
    assert.ok(loadPersistedState().pinned.includes("review-code"));
  });

  test("copied feedback names the last copied item and clears by itself", async (t) => {
    t.mock.timers.enable({ apis: ["setTimeout"] });
    const hook = await renderHook(() => uiHooks.useCopiedKey());
    const tick = (ms) => act(() => t.mock.timers.tick(ms));

    await act(() => hook.current.markCopied("one"));
    await tick(1000);
    await act(() => hook.current.markCopied("two"));
    await tick(1499);
    assert.equal(hook.current.copiedKey, "two");
    await tick(1);
    assert.equal(hook.current.copiedKey, null);
  });

  test("popovers close on an outside click or Escape", async () => {
    const escapes = [];
    const hook = await renderHook(() => uiHooks.usePopover((event) => escapes.push(event.key)));
    const show = () => act(() => hook.current.setOpen(true));
    const send = (type, key) =>
      act(() => fakes.document.dispatchEvent(Object.assign(new Event(type), { key })));
    let inside = true;
    const anchor = { contains: () => inside };
    hook.current.anchorRef.current = anchor;

    await show();
    await send("click");
    await send("keydown", "a");
    assert.equal(hook.current.open, true);
    inside = false;
    await act(() =>
      fakes.document.dispatchEvent(
        Object.assign(new Event("click"), { composedPath: () => [anchor, fakes.document] }),
      ),
    );
    assert.equal(hook.current.open, true);
    await send("click");
    assert.equal(hook.current.open, false);
    await show();
    await send("keydown", "Escape");
    assert.equal(hook.current.open, false);
    assert.deepEqual(escapes, ["Escape"]);
  });

  test("a new profile starts from the default settings and deleted lists leave every profile", async () => {
    const hook = await renderHook(() => useAppState(manifest));
    await act(() => hook.current.createProfile());
    const created = hook.current.customProfiles.at(-1);
    const { builtin, ...defaults } = createDefaultUniversalProfile();
    assert.equal(builtin, true);
    assert.deepEqual(created, { ...defaults, id: created.id, name: "New profile" });

    await act(() => hook.current.saveProfile({ ...created, defaultVocabs: [FIRST, SECOND] }));
    const universal = { ...hook.current.universalProfile, defaultVocabs: [THIRD] };
    await act(() => hook.current.applyProfileUpdate(universal));
    await act(() => hook.current.pruneVocabSlug(FIRST));
    assert.deepEqual(hook.current.customProfiles.at(-1).defaultVocabs, [SECOND]);
    assert.equal(hook.current.universalProfile, universal);
    await act(() => hook.current.pruneVocabSlug(THIRD));
    assert.deepEqual(hook.current.universalProfile.defaultVocabs, []);
  });

  function installRoutingFakes(t, initialHash = "") {
    fakes.localStorage.setItem("agent_prompts_state_v1", "");
    const calls = [];
    const scrolled = [];
    const location = {
      origin: "https://example.test",
      pathname: "/agent-prompts/",
      hash: initialHash,
    };
    const history = {
      pushState(_state, _title, url) {
        calls.push({ type: "push", url: String(url) });
        location.hash = String(url);
      },
      replaceState(_state, _title, url) {
        calls.push({ type: "replace", url: String(url) });
        location.hash = String(url);
      },
    };
    const prevScrollTo = fakes.window.scrollTo;
    const prevGetElementById = fakes.document.getElementById;
    const prevQuerySelector = fakes.document.querySelector;
    fakes.window.location = location;
    fakes.window.history = history;
    fakes.window.scrollTo = (opts) => scrolled.push({ target: "window", opts });
    fakes.document.getElementById = (id) => ({
      id,
      scrollIntoView(opts) {
        scrolled.push({ target: `#${id}`, opts });
      },
    });
    fakes.document.querySelector = (selector) => ({
      selector,
      scrollIntoView(opts) {
        scrolled.push({ target: selector, opts });
      },
    });
    t.after(() => {
      delete fakes.window.location;
      delete fakes.window.history;
      if (prevScrollTo === undefined) delete fakes.window.scrollTo;
      else fakes.window.scrollTo = prevScrollTo;
      if (prevGetElementById === undefined) delete fakes.document.getElementById;
      else fakes.document.getElementById = prevGetElementById;
      if (prevQuerySelector === undefined) delete fakes.document.querySelector;
      else fakes.document.querySelector = prevQuerySelector;
    });
    return { location, calls, scrolled };
  }

  test("initial hash hydrates vocabulary slice, prompt with sel, and rule with section", async (t) => {
    const sliceEnv = installRoutingFakes(t, "#/vocabulary/design/motion");
    const sliceHook = await renderHook(() => useAppState(manifest));
    assert.equal(sliceHook.current.nav, "vocabulary");
    assert.equal(sliceHook.current.vocab.activeDomainSlug, "design");
    assert.equal(sliceHook.current.vocab.inspectingVocabId, "motion");
    assert.equal(sliceEnv.calls.length, 0);
    assert.equal(sliceHook.current.shareBaseHref, "https://example.test/agent-prompts/");
    assert.equal(
      sliceHook.current.buildShareUrlForRoute(sliceHook.current.currentRoute),
      "https://example.test/agent-prompts/#/vocabulary/design/motion",
    );

    const promptEnv = installRoutingFakes(
      t,
      "#/prompts/drain-repository-backlog?sel=motion,interaction",
    );
    const promptHook = await renderHook(() => useAppState(manifest));
    assert.equal(promptHook.current.nav, "prompts");
    assert.equal(promptHook.current.view, "composer");
    assert.equal(promptHook.current.selectedSlug, "drain-repository-backlog");
    assert.deepEqual(
      promptHook.current.attachedVocabs.map((v) => v.slug),
      ["motion", "interaction"],
    );
    assert.equal(promptEnv.calls.length, 0);

    const ruleEnv = installRoutingFakes(
      t,
      "#/rules/references/verification-and-quality.md?section=verification-matrix",
    );
    const ruleHook = await renderHook(() => useAppState(manifest));
    assert.equal(ruleHook.current.nav, "rules");
    assert.equal(ruleHook.current.activeRuleSection, "verification-matrix");
    assert.equal(ruleHook.current.pendingHash?.hash, "verification-matrix");
    assert.ok(ruleEnv.scrolled.some((entry) => entry.target === "#verification-matrix"));
    await act(() => ruleHook.current.setSelectedRuleId(manifest.rulesDocs[0].id));
    assert.equal(ruleHook.current.activeRuleSection, null);
  });

  test("route navigation chooses pushState for path changes and replaceState for query refinements", async (t) => {
    const env = installRoutingFakes(t, "");
    const hook = await renderHook(() => useAppState(manifest));
    assert.equal(env.calls.length, 0);

    await act(() => {
      hook.current.setSelectedSlug("drain-repository-backlog");
      hook.current.setView("composer");
    });
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: "#/prompts/drain-repository-backlog",
    });

    await act(() => hook.current.attachVocabsToComposer([FIRST]));
    assert.deepEqual(env.calls.at(-1), {
      type: "replace",
      url: `#/prompts/drain-repository-backlog?sel=${FIRST}`,
    });

    await act(() => {
      hook.current.setNav("vocabulary");
      hook.current.vocab.setVocabMode("all");
    });
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: "#/vocabulary/lists",
    });

    await act(() => hook.current.vocab.setVocabSearch("motion"));
    assert.deepEqual(env.calls.at(-1), {
      type: "replace",
      url: "#/vocabulary/lists?q=motion",
    });
  });

  test("popstate and hashchange handle Back/Forward navigation and ignore skip-link fragments", async (t) => {
    const env = installRoutingFakes(t, "#/prompts/drain-repository-backlog");
    const hook = await renderHook(() => useAppState(manifest));
    assert.equal(hook.current.selectedSlug, "drain-repository-backlog");

    await act(() => hook.current.openDoc("rules", manifest.rulesDocs[0].id));
    assert.equal(hook.current.nav, "rules");
    const callsBeforeBack = env.calls.length;

    env.location.hash = "#/prompts/drain-repository-backlog";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    await act(() => fakes.window.dispatchEvent(new Event("hashchange")));
    assert.equal(hook.current.nav, "prompts");
    assert.equal(hook.current.view, "composer");
    assert.equal(hook.current.selectedSlug, "drain-repository-backlog");
    assert.equal(env.calls.length, callsBeforeBack);

    const toastBeforeSkip = hook.current.toast.message;
    env.location.hash = "#main-content";
    await act(() => fakes.window.dispatchEvent(new Event("hashchange")));
    assert.equal(hook.current.nav, "prompts");
    assert.equal(hook.current.view, "composer");
    assert.equal(hook.current.selectedSlug, "drain-repository-backlog");
    assert.equal(hook.current.toast.message, toastBeforeSkip);
    assert.equal(env.calls.length, callsBeforeBack);
  });

  test("invalid routes fall back with an info toast and replaceState canonicalization", async (t) => {
    const env = installRoutingFakes(t, "#/prompts/does-not-exist");
    const hook = await renderHook(() => useAppState(manifest));
    assert.equal(hook.current.nav, "prompts");
    assert.equal(hook.current.view, "catalog");
    assert.equal(hook.current.toast.tone, "info");
    assert.match(hook.current.toast.message, /does-not-exist/);
    assert.deepEqual(env.calls, [{ type: "replace", url: "#/prompts" }]);
  });

  test("preset deep link highlights activePresetId and scrolls matching card into view", async (t) => {
    const preset = manifest.vocabPresets[0];
    const env = installRoutingFakes(t, `#/vocabulary/presets?preset=${preset.id}`);
    const hook = await renderHook(() => useAppState(manifest));
    assert.equal(hook.current.nav, "vocabulary");
    assert.equal(hook.current.vocab.vocabMode, "packages");
    assert.equal(hook.current.vocab.activePresetId, preset.id);
    assert.ok(env.scrolled.some((entry) => entry.target === `[data-preset-id="${preset.id}"]`));
  });

  test("undo toasts restore cleared selection, reset params/session, and deleted local items", async () => {
    const hook = await renderHook(() => useAppState(manifest));

    await act(() => hook.current.vocab.applyPreset([FIRST, SECOND]));
    await act(() => hook.current.vocab.clearVocabSelection());
    assert.deepEqual(hook.current.vocab.selectedVocabIds, []);
    assert.equal(hook.current.toast.message, "Cleared 2 slices");
    assert.equal(hook.current.toast.action?.label, "Undo");
    await act(() => hook.current.toast.action.onAction());
    assert.deepEqual(hook.current.vocab.selectedVocabIds, [FIRST, SECOND]);

    await act(() => hook.current.setParam("drain-repository-backlog", "SCOPE", "web/"));
    await act(() => hook.current.resetParams("drain-repository-backlog"));
    assert.equal(hook.current.paramValues["drain-repository-backlog"], undefined);
    assert.equal(hook.current.toast.action?.label, "Undo");
    await act(() => hook.current.toast.action.onAction());
    assert.equal(hook.current.paramValues["drain-repository-backlog"]?.SCOPE, "web/");

    await act(() => hook.current.patchSession({ harness: "codex" }));
    await act(() => hook.current.resetSession());
    assert.equal(hook.current.sessionOverrides.harness, null);
    await act(() => hook.current.toast.action.onAction());
    assert.equal(hook.current.sessionOverrides.harness, "codex");

    await act(() =>
      hook.current.saveLocalPrompt({
        existingSlug: null,
        title: "Temp Prompt",
        category: "Local",
        slot: "Task",
        summary: "",
        body: "Run checks",
      }),
    );
    const localSlug = hook.current.selectedSlug;
    await act(() => hook.current.deleteLocalPrompt(localSlug));
    assert.equal(
      hook.current.allPrompts.some((p) => p.slug === localSlug),
      false,
    );
    assert.equal(hook.current.toast.action?.label, "Undo");
    await act(() => hook.current.toast.action.onAction());
    assert.equal(
      hook.current.allPrompts.some((p) => p.slug === localSlug),
      true,
    );

    await act(() => hook.current.vocab.saveCustomPreset("Temp Pack", [FIRST]));
    const presetId = hook.current.vocab.customVocabPresets.at(-1).id;
    await act(() => hook.current.vocab.deleteCustomPreset(presetId));
    assert.equal(hook.current.vocab.customVocabPresets.length, 0);
    await act(() => hook.current.toast.action.onAction());
    assert.equal(hook.current.vocab.customVocabPresets.length, 1);

    await act(() =>
      hook.current.vocab.saveLocalVocab({
        existingSlug: null,
        title: "Temp Vocab",
        cluster: "",
        summary: "",
        body: "- term",
      }),
    );
    const localVocabSlug = hook.current.vocab.inspectingVocabId;
    await act(() => hook.current.vocab.deleteLocalVocab(localVocabSlug));
    assert.equal(hook.current.vocab.localVocabs.length, 0);
    await act(() => hook.current.toast.action.onAction());
    assert.equal(hook.current.vocab.localVocabs.length, 1);
  });

  test("bubbling cancel event from a child input inside a modal dialog does not close or prompt discard", async () => {
    let closed = 0;
    const dlg = Object.assign(new BubblingElement(fakes.document), {
      open: false,
      showModal() {
        this.open = true;
      },
      close() {
        this.open = false;
      },
    });
    const input = new BubblingElement(fakes.document);
    input.parentNode = dlg;
    const hook = await renderHook(() => {
      const [open, setOpen] = useState(false);
      const [isDirty, setIsDirty] = useState(true);
      const modal = uiHooks.useModalDialog({
        open,
        isDirty,
        onClose: () => {
          closed += 1;
          setOpen(false);
        },
      });
      return { ...modal, open, setOpen, setIsDirty };
    });

    hook.current.dialogRef.current = dlg;
    await act(() => hook.current.setOpen(true));
    assert.equal(dlg.open, true);

    const dirtyChildCancel = new Event("cancel", { bubbles: true, cancelable: true });
    await act(() => input.dispatchEvent(dirtyChildCancel));
    assert.equal(dirtyChildCancel.defaultPrevented, false);
    assert.equal(closed, 0);
    assert.equal(hook.current.confirmingClose, false);

    await act(() => hook.current.setIsDirty(false));
    const cleanChildCancel = new Event("cancel", { bubbles: true, cancelable: true });
    await act(() => input.dispatchEvent(cleanChildCancel));
    assert.equal(cleanChildCancel.defaultPrevented, false);
    assert.equal(closed, 0);
    assert.equal(hook.current.open, true);

    await act(() => hook.current.setIsDirty(true));
    const directCancel = new Event("cancel", { cancelable: true });
    await act(() => dlg.dispatchEvent(directCancel));
    assert.equal(directCancel.defaultPrevented, true);
    assert.equal(closed, 0);
    assert.equal(hook.current.confirmingClose, true);
  });

  test("popstate back to a prompt route preserves local vocabularies and explicit empty selection", async (t) => {
    const env = installRoutingFakes(t, "#/prompts/drain-repository-backlog");
    const hook = await renderHook(() => useAppState(manifest));

    await act(() =>
      hook.current.vocab.saveLocalVocab({
        existingSlug: null,
        title: "Local Terms",
        cluster: "",
        summary: "",
        body: "- alpha",
      }),
    );
    const localSlug = hook.current.vocab.localVocabs[0].slug;
    await act(() => hook.current.attachVocabsToComposer([localSlug]));
    assert.deepEqual(hook.current.sessionOverrides.vocabs, [localSlug]);

    await act(() => hook.current.openDoc("rules", manifest.rulesDocs[0].id));
    env.location.hash = "#/prompts/drain-repository-backlog";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.equal(hook.current.nav, "prompts");
    assert.equal(hook.current.view, "composer");
    assert.deepEqual(hook.current.sessionOverrides.vocabs, [localSlug]);

    env.location.hash = `#/prompts/drain-repository-backlog?sel=${FIRST}`;
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.deepEqual(hook.current.sessionOverrides.vocabs, [FIRST, localSlug]);

    await act(() =>
      hook.current.saveProfile({ ...hook.current.universalProfile, defaultVocabs: [FIRST] }),
    );
    await act(() => hook.current.attachVocabsToComposer([]));
    assert.deepEqual(hook.current.sessionOverrides.vocabs, []);
    assert.deepEqual(hook.current.attachedVocabs, []);

    await act(() => hook.current.openDoc("rules", manifest.rulesDocs[0].id));
    env.location.hash = "#/prompts/drain-repository-backlog";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.deepEqual(hook.current.sessionOverrides.vocabs, []);
    assert.deepEqual(hook.current.attachedVocabs, []);
  });

  test("useProfilesState handles remote overrides lifecycle and per-key storage warnings", async (t) => {
    const prevFetch = globalThis.fetch;
    let fetchHandler = async () => ({ ok: true, text: async () => "  org rules  " });
    globalThis.fetch = (url, init) => fetchHandler(url, init);
    t.after(() => {
      globalThis.fetch = prevFetch;
    });

    const toasts = [];
    const flush = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    const orgUrl = "https://org.example.test/overrides.md";
    const initial = { ...loadPersistedState(), orgOptInEnabled: true };
    const hook = await renderHook(() =>
      useProfilesState({
        initial,
        onResetSession: () => {},
        showToast: (message, opts) => toasts.push({ message, tone: opts?.tone }),
        optInOrgUrl: orgUrl,
        optInOrgName: "Acme",
      }),
    );
    await flush();
    assert.equal(hook.current.remoteOverridesStatus, "ready");
    assert.equal(hook.current.remoteOverridesError, null);
    assert.equal(hook.current.optInOrgProfile?.body, "org rules");

    fetchHandler = async () => ({
      ok: false,
      status: 503,
      statusText: "Service Unavailable",
      text: async () => "",
    });
    await act(() => hook.current.toggleOrgOptIn());
    assert.equal(hook.current.remoteOverridesStatus, "idle");
    await act(() => hook.current.toggleOrgOptIn());
    await flush();
    assert.equal(hook.current.remoteOverridesStatus, "error");
    assert.match(hook.current.remoteOverridesError, /503 Service Unavailable/);
    assert.ok(toasts.some((item) => item.tone === "error" && /503/.test(item.message)));

    fetchHandler = async () => ({ ok: true, text: async () => "recovered org rules" });
    await act(() => hook.current.retryRemoteOverrides());
    await flush();
    assert.equal(hook.current.remoteOverridesStatus, "ready");
    assert.equal(hook.current.remoteOverridesError, null);
    assert.equal(hook.current.optInOrgProfile?.body, "recovered org rules");

    let capturedSignal = null;
    let resolveDeferred = null;
    fetchHandler = (_url, init) => {
      capturedSignal = init?.signal ?? null;
      return new Promise((resolve) => {
        resolveDeferred = resolve;
      });
    };
    await act(() => hook.current.toggleOrgOptIn());
    await act(() => hook.current.toggleOrgOptIn());
    assert.equal(hook.current.remoteOverridesStatus, "loading");
    assert.equal(capturedSignal?.aborted, false);
    await act(() => hook.current.toggleOrgOptIn());
    assert.equal(capturedSignal?.aborted, true);
    assert.equal(hook.current.remoteOverridesStatus, "idle");
    resolveDeferred?.({ ok: true, text: async () => "stale" });
    await flush();
    assert.equal(hook.current.remoteOverridesStatus, "idle");
    assert.equal(hook.current.optInOrgProfile?.body, "");

    let failStateWrite = true;
    const prevSetItem = fakes.localStorage.setItem;
    fakes.localStorage.setItem = (key, value) => {
      if (failStateWrite && key === "agent_prompts_state_v1") {
        throw Object.assign(new Error("full"), { name: "QuotaExceededError" });
      }
      return prevSetItem(key, value);
    };
    t.after(() => {
      fakes.localStorage.setItem = prevSetItem;
    });

    const appHook = await renderHook(() => useAppState(manifest));
    assert.match(appHook.current.storageWarning, /Browser storage is full/);
    await act(() => appHook.current.setThemeMode("dark"));
    assert.match(appHook.current.storageWarning, /Browser storage is full/);
    await act(() => appHook.current.toggleSessionDefaultsOpen());
    assert.match(appHook.current.storageWarning, /Browser storage is full/);
    failStateWrite = false;
    await act(() => appHook.current.togglePin("ablate-agent-text"));
    assert.equal(appHook.current.storageWarning, null);
  });

  test("rules search filtering out selectedRuleId derives the displayed rule route in useUrlSync", async (t) => {
    const env = installRoutingFakes(t, "");
    const hook = await renderHook(() => useAppState(manifest));
    const [firstRule, secondRule] = manifest.rulesDocs;

    await act(() => hook.current.openDoc("rules", firstRule.id, "overview"));
    assert.deepEqual(hook.current.currentRoute, {
      kind: "rule",
      rulePath: ruleDocToRoutePath(firstRule),
      section: "overview",
    });

    const callsBeforeSearch = env.calls.length;
    await act(() => hook.current.setRuleSearch(secondRule.path));
    assert.deepEqual(hook.current.currentRoute, {
      kind: "rule",
      rulePath: ruleDocToRoutePath(secondRule),
      section: null,
    });
    const searchedHash = serializeRoute(hook.current.currentRoute);
    assert.equal(env.location.hash, searchedHash);
    assert.deepEqual(env.calls.slice(callsBeforeSearch), [{ type: "replace", url: searchedHash }]);

    const callsBeforeClear = env.calls.length;
    await act(() => hook.current.setRuleSearch(""));
    assert.deepEqual(hook.current.currentRoute, {
      kind: "rule",
      rulePath: ruleDocToRoutePath(firstRule),
      section: "overview",
    });
    const restoredHash = serializeRoute(hook.current.currentRoute);
    assert.deepEqual(env.calls.slice(callsBeforeClear), [{ type: "replace", url: restoredHash }]);

    const callsBeforeSelect = env.calls.length;
    await act(() => {
      hook.current.setSelectedRuleId(secondRule.id);
      hook.current.setActiveRuleSection("details");
    });
    assert.equal(hook.current.selectedRuleId, secondRule.id);
    assert.equal(hook.current.activeRuleSection, "details");
    assert.deepEqual(env.calls.slice(callsBeforeSelect), [
      { type: "push", url: serializeRoute(hook.current.currentRoute) },
    ]);
  });

  test("popstate on vocabulary routes restores empty and non-empty sel while preserving local slugs", async (t) => {
    const env = installRoutingFakes(t, "#/vocabulary/domains");
    const hook = await renderHook(() => useAppState(manifest));

    await act(() =>
      hook.current.vocab.saveLocalVocab({
        existingSlug: null,
        title: "Local Slice",
        cluster: "",
        summary: "",
        body: "- term",
      }),
    );
    const localSlug = hook.current.vocab.localVocabs[0].slug;
    assert.deepEqual(hook.current.vocab.selectedVocabIds, [localSlug]);

    env.location.hash = `#/vocabulary/domains?sel=${FIRST},${SECOND}`;
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.deepEqual(hook.current.vocab.selectedVocabIds, [FIRST, SECOND, localSlug]);

    env.location.hash = "#/vocabulary/domains";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.deepEqual(hook.current.vocab.selectedVocabIds, [localSlug]);

    env.location.hash = `#/vocabulary/flows?sel=${THIRD}`;
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.deepEqual(hook.current.vocab.selectedVocabIds, [THIRD, localSlug]);

    await act(() => hook.current.vocab.deleteLocalVocab(localSlug));
    assert.deepEqual(hook.current.vocab.selectedVocabIds, [THIRD]);

    env.location.hash = "#/vocabulary/flows";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.deepEqual(hook.current.vocab.selectedVocabIds, []);
  });
});
