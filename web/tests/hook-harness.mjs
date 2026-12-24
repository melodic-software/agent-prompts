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

  async function renderHook(useHook) {
    const result = {};
    const root = createRoot(new FakeElement(fakes.document));
    roots.push(root);
    await act(() => root.render(createElement(Probe, { useHook, result })));
    return result;
  }

  return { fakes, renderHook };
}
