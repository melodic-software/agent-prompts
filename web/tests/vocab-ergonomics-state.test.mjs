import assert from "node:assert/strict";
import fs from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { after, afterEach, before, describe, test } from "node:test";
import { fileURLToPath } from "node:url";

import { createElement, act as reactAct } from "react";

async function act(callback) {
  return reactAct(async () => callback());
}

const testDir = path.dirname(fileURLToPath(import.meta.url));
const manifest = JSON.parse(
  fs.readFileSync(path.resolve(testDir, "../src/generated/manifest.json"), "utf8"),
);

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

describe("vocab ergonomics state and routing", () => {
  const originals = {};
  const fakes = createFakes();
  const roots = [];
  let viteEnvHook;
  let createRoot;
  let useAppState;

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
    ({ useAppState } = await import("../src/state/useAppState.ts"));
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

  function installRoutingFakes(t, initialHash = "") {
    fakes.localStorage.setItem("agent_prompts_state_v1", "");
    const calls = [];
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
    fakes.window.location = location;
    fakes.window.history = history;
    fakes.window.scrollTo = () => {};
    t.after(() => {
      delete fakes.window.location;
      delete fakes.window.history;
      if (prevScrollTo === undefined) delete fakes.window.scrollTo;
      else fakes.window.scrollTo = prevScrollTo;
    });
    return { location, calls };
  }

  test("hydrates family and universal list filters, uses replaceState, resets page, and keeps scope backward compatibility", async (t) => {
    const env = installRoutingFakes(t, "#/vocabulary/lists?family=product-experience&universal=1");
    const hook = await renderHook(() => useAppState(manifest));

    assert.equal(hook.current.nav, "vocabulary");
    assert.equal(hook.current.vocab.vocabMode, "all");
    assert.equal(hook.current.vocab.vocabFamilyFilter, "product-experience");
    assert.equal(hook.current.vocab.vocabUniversalOnly, true);
    assert.equal(hook.current.vocab.vocabScope, "all");
    assert.equal(env.calls.length, 0);
    assert.deepEqual(hook.current.currentRoute, {
      kind: "vocab-lists",
      q: "",
      scope: "all",
      domain: "all",
      family: "product-experience",
      universal: true,
      sel: [],
    });

    await act(() => hook.current.vocab.setVocabPage(3));
    assert.equal(hook.current.vocab.vocabPage, 3);
    await act(() => hook.current.vocab.setVocabFamilyFilter("software-craft"));
    assert.equal(hook.current.vocab.vocabPage, 1);
    assert.equal(hook.current.vocab.vocabFamilyFilter, "software-craft");
    assert.deepEqual(env.calls.at(-1), {
      type: "replace",
      url: "#/vocabulary/lists?family=software-craft&universal=1",
    });

    await act(() => hook.current.vocab.setVocabPage(2));
    await act(() => hook.current.vocab.setVocabUniversalOnly(false));
    assert.equal(hook.current.vocab.vocabPage, 1);
    assert.equal(hook.current.vocab.vocabUniversalOnly, false);
    assert.deepEqual(env.calls.at(-1), {
      type: "replace",
      url: "#/vocabulary/lists?family=software-craft",
    });

    await act(() => hook.current.vocab.setVocabFamilyFilter("all"));
    assert.deepEqual(env.calls.at(-1), {
      type: "replace",
      url: "#/vocabulary/lists",
    });

    env.location.hash = "#/vocabulary/lists?scope=Web";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.equal(hook.current.vocab.vocabScope, "Web");
    assert.equal(hook.current.vocab.vocabFamilyFilter, "all");
    assert.equal(hook.current.vocab.vocabUniversalOnly, false);

    await act(() => {
      hook.current.vocab.setVocabFamilyFilter("creative-media");
      hook.current.vocab.setVocabUniversalOnly(true);
    });
    await act(() => hook.current.vocab.setVocabMode("all"));
    assert.equal(hook.current.vocab.vocabFamilyFilter, "all");
    assert.equal(hook.current.vocab.vocabUniversalOnly, false);
    assert.equal(hook.current.vocab.vocabScope, "all");
    assert.equal(hook.current.vocab.vocabPage, 1);
  });

  test("hydrates #/vocabulary/flows landing with null activeFlowId and pushes archetype selection and return", async (t) => {
    const env = installRoutingFakes(t, "#/vocabulary/flows");
    const hook = await renderHook(() => useAppState(manifest));

    assert.equal(hook.current.nav, "vocabulary");
    assert.equal(hook.current.vocab.vocabMode, "flows");
    assert.equal(hook.current.vocab.activeFlowId, null);
    assert.equal(hook.current.vocab.activeFlowStage, null);
    assert.equal(env.calls.length, 0);
    assert.deepEqual(hook.current.currentRoute, {
      kind: "vocab-flows",
      flowId: null,
      stage: null,
      sel: [],
    });

    const [firstFlow, secondFlow] = manifest.vocabFlows;
    await act(() => hook.current.vocab.setActiveFlowId(firstFlow.id));
    assert.equal(hook.current.vocab.activeFlowId, firstFlow.id);
    assert.equal(hook.current.vocab.activeFlowStage, 0);
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: `#/vocabulary/flows/${firstFlow.id}?stage=0`,
    });

    await act(() => hook.current.vocab.setActiveFlowStage(4));
    assert.equal(hook.current.vocab.activeFlowStage, 4);
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: `#/vocabulary/flows/${firstFlow.id}?stage=4`,
    });

    await act(() => hook.current.vocab.setActiveFlowId(secondFlow.id));
    assert.equal(hook.current.vocab.activeFlowId, secondFlow.id);
    assert.equal(hook.current.vocab.activeFlowStage, 0);
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: `#/vocabulary/flows/${secondFlow.id}?stage=0`,
    });

    await act(() => hook.current.vocab.setActiveFlowId(null));
    assert.equal(hook.current.vocab.activeFlowId, null);
    assert.equal(hook.current.vocab.activeFlowStage, null);
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: "#/vocabulary/flows",
    });
  });

  test("hydrates #/vocabulary/flows/web-application?stage=3 and supports Back and Forward across stages", async (t) => {
    const env = installRoutingFakes(t, "#/vocabulary/flows/web-application?stage=3");
    const hook = await renderHook(() => useAppState(manifest));

    assert.equal(hook.current.nav, "vocabulary");
    assert.equal(hook.current.vocab.vocabMode, "flows");
    assert.equal(hook.current.vocab.activeFlowId, "web-application");
    assert.equal(hook.current.vocab.activeFlowStage, 3);
    assert.equal(env.calls.length, 0);
    assert.deepEqual(hook.current.currentRoute, {
      kind: "vocab-flows",
      flowId: "web-application",
      stage: 3,
      sel: [],
    });

    await act(() => hook.current.vocab.toggleFlowModifier("visual-craft"));
    assert.equal(hook.current.vocab.activeFlowModifiers.has("visual-craft"), true);

    await act(() => hook.current.vocab.setActiveFlowStage(1));
    assert.equal(hook.current.vocab.activeFlowStage, 1);
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: "#/vocabulary/flows/web-application?stage=1",
    });

    await act(() => hook.current.vocab.setActiveFlowStage(5));
    assert.equal(hook.current.vocab.activeFlowStage, 5);
    assert.deepEqual(env.calls.at(-1), {
      type: "push",
      url: "#/vocabulary/flows/web-application?stage=5",
    });

    const callsBeforePopstate = env.calls.length;
    env.location.hash = "#/vocabulary/flows/web-application?stage=1";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.equal(hook.current.vocab.activeFlowId, "web-application");
    assert.equal(hook.current.vocab.activeFlowStage, 1);
    assert.equal(hook.current.vocab.activeFlowModifiers.has("visual-craft"), true);
    assert.equal(env.calls.length, callsBeforePopstate);

    env.location.hash = "#/vocabulary/flows/web-application?stage=3";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.equal(hook.current.vocab.activeFlowId, "web-application");
    assert.equal(hook.current.vocab.activeFlowStage, 3);
    assert.equal(env.calls.length, callsBeforePopstate);

    env.location.hash = "#/vocabulary/flows/web-application?stage=5";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.equal(hook.current.vocab.activeFlowId, "web-application");
    assert.equal(hook.current.vocab.activeFlowStage, 5);

    env.location.hash = "#/vocabulary/flows";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.equal(hook.current.vocab.activeFlowId, null);
    assert.equal(hook.current.vocab.activeFlowStage, null);
    assert.equal(hook.current.vocab.activeFlowModifiers.size, 0);
    assert.equal(env.calls.length, callsBeforePopstate);

    env.location.hash = "#/vocabulary/flows/web-application";
    await act(() => fakes.window.dispatchEvent(new Event("popstate")));
    assert.equal(hook.current.vocab.activeFlowId, "web-application");
    assert.equal(hook.current.vocab.activeFlowStage, null);
    assert.deepEqual(hook.current.currentRoute, {
      kind: "vocab-flows",
      flowId: "web-application",
      stage: null,
      sel: [],
    });
  });
});
