import assert from "node:assert/strict";

import {
  cloneElement,
  createElement,
  Fragment,
  isValidElement,
  useLayoutEffect,
  useState,
} from "react";

import { startComponentServer } from "./component-server.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const live = new Map();
const watched = new WeakMap();

function Host({ host, children }) {
  const [node] = useState(() => ({}));
  useLayoutEffect(() => {
    live.set(host, node);
    return () => live.delete(host);
  }, [host, node]);
  return children;
}

function watch(node) {
  if (Array.isArray(node)) {
    return node.map((child, index) =>
      isValidElement(child)
        ? createElement(Fragment, { key: child.key ?? index }, watch(child))
        : watch(child),
    );
  }
  if (!isValidElement(node)) return null;
  const { type, key, props } = node;
  if (typeof type === "string") {
    return createElement(Host, { key, host: node }, watch(props.children));
  }
  if (typeof type !== "function") return cloneElement(node, {}, watch(props.children));
  if (!watched.has(type)) watched.set(type, (given) => watch(type(given)));
  return createElement(watched.get(type), { ...props, key });
}

function Page({ useApp, AppContext, Part, props }) {
  return createElement(AppContext, { value: useApp() }, watch(createElement(Part, props)));
}

function textOf(node) {
  if (Array.isArray(node)) return node.map(textOf).join("");
  if (isValidElement(node)) return textOf(node.props.children);
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

function labelOf({ id }) {
  const label = [...live.keys()].find(
    ({ type, props }) => type === "label" && props.htmlFor === id,
  );
  return id && label ? textOf(label.props.children).trim() : undefined;
}

const nameOf = ({ props }) => props["aria-label"] ?? textOf(props.children).trim();

export function setupLiveParts() {
  const load = startComponentServer();
  let AppContext;
  let createRoot;
  let useAppState;
  const roots = [];
  const harness = setupApp(manifest, async () => {
    ({ AppContext } = await load("frame/AppContext.tsx"));
    ({ createRoot } = await import("react-dom/client"));
    ({ useAppState } = await import("../src/state/useAppState.ts"));
  });

  async function open(file, name, options = {}) {
    const { hash = "", change = (app) => app, props, isReload = false } = options;
    const { [name]: Part } = await load(file);
    const page = {};
    const readApp = () => {
      page.app = change(useAppState(manifest));
      return page.app;
    };
    if (!isReload) harness.fakes.sessionStorage.clear();
    harness.browser.openAt(hash);
    const root = createRoot(new harness.fakes.Element(harness.fakes.document));
    roots.push(root);
    await act(() => root.render(createElement(Page, { useApp: readApp, AppContext, Part, props })));

    const all = (tag) => [...live.keys()].filter(({ type }) => type === tag);
    function findHost(label, handler) {
      const found = [...live.keys()].filter(
        (host) => host.props[handler] && [nameOf(host), labelOf(host.props)].includes(label),
      );
      assert.equal(found.length, 1, `one "${label}" with ${handler}`);
      return found[0];
    }
    const find = (label, handler) => findHost(label, handler).props[handler];
    return {
      get app() {
        return page.app;
      },
      names: (tag) => all(tag).map(nameOf),
      valueOf: (label) => findHost(label, "onChange").props.value,
      nodes: (tag, name) =>
        all(tag)
          .filter((host) => nameOf(host) === name)
          .map((host) => live.get(host)),
      rows: () => all("tr").map(({ props }) => [props.children].flat().map((cell) => textOf(cell))),
      change: (step) => act(() => step(page.app)),
      press: (label) => act(() => find(label, "onClick")({})),
      focus: (label) => act(() => find(label, "onFocus")({})),
      mainCopies: () =>
        all("button")
          .filter(({ props }) => props["data-main-copy"] !== undefined)
          .map(nameOf),
      type: (label, value) => act(() => find(label, "onChange")({ target: { value } })),
      chooseFile: (file) =>
        act(async () => {
          const field = all("input").find(({ props }) => props.type === "file");
          field.props.onChange({ target: { files: [file] } });
          await new Promise((resolve) => setImmediate(resolve));
        }),
    };
  }

  const close = () =>
    act(() => {
      for (const root of roots.splice(0)) root.unmount();
    });
  return { ...harness, open, close };
}
