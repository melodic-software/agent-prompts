import { registerHooks } from "node:module";
import { after, afterEach, before } from "node:test";

import { createElement, act as reactAct } from "react";

export async function act(callback) {
  return reactAct(async () => callback());
}

export class FakeElement extends EventTarget {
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

function createStorage() {
  const entries = new Map();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    clear: () => entries.clear(),
  };
}

function createFakes() {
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
    localStorage: createStorage(),
    sessionStorage: createStorage(),
    requestAnimationFrame: (callback) => callback(),
    IS_REACT_ACT_ENVIRONMENT: true,
  };
}

export function registerViteEnvHook() {
  return registerHooks({
    load(url, context, nextLoad) {
      const loaded = nextLoad(url, context);
      if (!url.includes("/src/state/")) return loaded;
      const source = String(loaded.source).replaceAll("import.meta.env", "({})");
      return { ...loaded, source };
    },
  });
}

export function setupHookHarness(loadHooks) {
  const originals = {};
  const fakes = createFakes();
  const roots = [];
  let createRoot;

  before(async () => {
    for (const [name, value] of Object.entries(fakes)) {
      originals[name] = Object.getOwnPropertyDescriptor(globalThis, name);
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }
    ({ createRoot } = await import("react-dom/client"));
    await loadHooks();
  });

  afterEach(() =>
    act(() => {
      for (const root of roots.splice(0)) root.unmount();
    }),
  );

  after(() => {
    for (const [name, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });

  async function mount(useHook) {
    const result = {};
    const root = createRoot(new FakeElement(fakes.document));
    roots.push(root);
    await act(() => root.render(createElement(Probe, { useHook, result })));
    return result;
  }

  function renderHook(useHook) {
    fakes.sessionStorage.clear();
    return mount(useHook);
  }

  async function reloadHook(useHook) {
    await act(() => {
      for (const root of roots.splice(0)) root.unmount();
    });
    return mount(useHook);
  }

  return { fakes, renderHook, reloadHook };
}

export function installRoutingFakes(fakes, t, initialHash = "") {
  fakes.localStorage.setItem("agent_prompts_state_v1", "");
  const calls = [];
  const scrolled = [];
  const location = {
    origin: "https://example.test",
    pathname: "/agent-prompts/",
    hash: initialHash,
  };
  const history = {
    state: null,
    pushState(state, _title, url) {
      calls.push({ type: "push", url: String(url) });
      history.state = state;
      location.hash = String(url);
    },
    replaceState(state, _title, url) {
      history.state = state;
      if (url === undefined) return;
      calls.push({ type: "replace", url: String(url) });
      location.hash = String(url);
    },
  };
  function openLink(hash) {
    history.state = null;
    location.hash = hash;
    return act(() => fakes.window.dispatchEvent(new Event("popstate")));
  }
  function traverse(entry) {
    history.state = entry.state;
    location.hash = entry.hash;
    return act(() => fakes.window.dispatchEvent(new Event("popstate")));
  }
  const currentEntry = () => ({ state: history.state, hash: location.hash });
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
  return { location, calls, scrolled, openLink, traverse, currentEntry };
}
