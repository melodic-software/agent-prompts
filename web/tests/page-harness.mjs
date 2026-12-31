import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import { startComponentServer } from "./component-server.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const toText = (html) =>
  html
    .replaceAll(/<[^>]*>/g, " ")
    .replaceAll("&quot;", '"')
    .replaceAll("&#x27;", "'")
    .replaceAll("&amp;", "&")
    .replaceAll(/\s+/g, " ")
    .trim();

export function setupPages() {
  const load = startComponentServer();
  let Layout;
  let AppContext;
  const harness = setupApp(manifest, async () => {
    ({ AppContext } = await load("frame/AppContext.tsx"));
    ({ Layout } = await load("Layout.tsx"));
  });

  async function open(hash) {
    const state = await harness.openTab(hash);
    const html = () =>
      renderToStaticMarkup(
        createElement(AppContext, { value: state.current }, createElement(Layout)),
      );
    const part = (pattern) => toText(pattern.exec(html())?.[0] ?? "");
    return {
      get app() {
        return state.current;
      },
      html,
      title: () => part(/<h1.*?<\/h1>/s),
      bar: () => part(/<div class="bar-line">.*?<div id="all-parts"/s),
      window: () => part(/<dialog.*?<\/dialog>/s),
      change: (step) => act(() => step(state.current)),
    };
  }
  return { ...harness, open };
}
