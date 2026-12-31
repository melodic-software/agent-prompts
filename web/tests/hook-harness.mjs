import { registerHooks } from "node:module";
import { after, afterEach, before } from "node:test";

import { createElement, act as reactAct } from "react";

export async function act(callback) {
  return reactAct(async () => callback());
}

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

function createStorage() {
  const entries = new Map();
  return {
    getItem: (key) => entries.get(key) ?? null,
    setItem: (key, value) => entries.set(key, value),
    clear: () => entries.clear(),
  };
}

function createBrowser(window, document) {
  const location = { origin: "https://example.test", pathname: "/agent-prompts/", hash: "" };
  const scrolled = [];
  const focused = [];
  const elements = new Map();
  let entries = [{ hash: "", state: null }];
  let at = 0;

  const show = () => {
    location.hash = entries[at].hash;
  };
  const tellPage = () => window.dispatchEvent(new Event("popstate"));
  const travel = (steps) => {
    if (!entries[at + steps]) return;
    at += steps;
    show();
    tellPage();
  };
  const history = {
    scrollRestoration: "auto",
    get state() {
      return entries[at].state;
    },
    pushState(state, _title, url) {
      entries = [...entries.slice(0, at + 1), { hash: String(url), state }];
      at += 1;
      show();
    },
    replaceState(state, _title, url = entries[at].hash) {
      entries[at] = { hash: String(url), state };
      show();
    },
    // Why: a browser tells the page about it later, never inside the call.
    back: () => queueMicrotask(() => travel(-1)),
  };

  function showElement(name) {
    const element = {
      checkVisibility: () => true,
      focus: () => focused.push(name),
      scrollIntoView: () => scrolled.push(name),
      querySelector: () => null,
      closest: () => null,
    };
    elements.set(name, element);
    return element;
  }

  Object.assign(window, {
    location,
    history,
    scrollY: 0,
    scrollTo({ top }) {
      window.scrollY = top;
      scrolled.push(top);
    },
    matchMedia: () => ({
      matches: false,
      addEventListener() {},
      removeEventListener() {},
    }),
  });
  Object.assign(document, {
    getElementById: (id) => elements.get(`#${id}`) ?? null,
    querySelector: (selector) => elements.get(selector) ?? null,
    querySelectorAll: (selector) => (elements.has(selector) ? [elements.get(selector)] : []),
  });

  class Link extends FakeElement {
    constructor(href) {
      super(document);
      this.href = href;
    }
    closest() {
      return this;
    }
    getAttribute() {
      return this.href;
    }
    hasAttribute() {
      return false;
    }
  }

  return {
    location,
    scrolled,
    focused,
    showElement,
    get entries() {
      return entries.map(({ hash }) => hash);
    },
    get position() {
      return at;
    },
    openAt(hash) {
      entries = [{ hash, state: null }];
      at = 0;
      window.scrollY = 0;
      elements.clear();
      showElement("main h1");
      scrolled.length = 0;
      focused.length = 0;
      show();
    },
    typeAddress: (hash) =>
      act(() => {
        entries = [...entries.slice(0, at + 1), { hash, state: null }];
        at += 1;
        show();
        tellPage();
      }),
    press: (hash) =>
      act(() => {
        const event = new Event("click", { cancelable: true });
        Object.defineProperty(event, "target", { value: new Link(hash) });
        document.dispatchEvent(Object.assign(event, { button: 0 }));
      }),
    back: () => act(() => travel(-1)),
    forward: () => act(() => travel(1)),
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
    CSS: { escape: String },
    Element: FakeElement,
    IS_REACT_ACT_ENVIRONMENT: true,
  };
}

function registerViteEnvHook() {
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
  const browser = createBrowser(fakes.window, fakes.document);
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

  function renderHook(useHook, hash = "") {
    fakes.sessionStorage.clear();
    browser.openAt(hash);
    return mount(useHook);
  }

  async function reloadHook(useHook) {
    await act(() => {
      for (const root of roots.splice(0)) root.unmount();
    });
    return mount(useHook);
  }

  return { fakes, browser, renderHook, reloadHook };
}

export function setupApp(manifest, loadMore = async () => {}) {
  let viteEnvHook;
  let useAppState;
  const harness = setupHookHarness(async () => {
    viteEnvHook = registerViteEnvHook();
    ({ useAppState } = await import("../src/state/useAppState.ts"));
    await loadMore();
  });
  after(() => viteEnvHook.deregister());
  return {
    ...harness,
    openTab: (hash) => harness.renderHook(() => useAppState(manifest), hash),
    reloadTab: () => harness.reloadHook(() => useAppState(manifest)),
  };
}
