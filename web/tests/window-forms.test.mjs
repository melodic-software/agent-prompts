import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";

import { createElement } from "react";

import { href } from "../src/domain/addresses.ts";
import { createDefaultUniversalProfile } from "../src/domain/sources.ts";
import { startComponentServer } from "./component-server.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const ORGANIZATION = {
  ...createDefaultUniversalProfile(),
  id: "deploy-org-opt-in",
  name: "Acme",
  body: "- Theirs",
  builtin: false,
  optInDeploy: true,
};

function Unfold({ element, onDialog }) {
  const next = element.type(element.props);
  const isDialog = next.type.name === "Dialog";
  onDialog(isDialog ? next : null);
  return isDialog ? null : createElement(Unfold, { key: next.key, element: next, onDialog });
}

function OpenWindow({ useApp, AppContext, windows, onApp, onDialog }) {
  const app = useApp();
  onApp(app);
  const { window: open } = app;
  if (!open) return null;
  const element = createElement(windows[open.kind], open);
  return createElement(AppContext, { value: app }, createElement(Unfold, { element, onDialog }));
}

function findProps(node, isWanted) {
  if (Array.isArray(node)) return node.map((child) => findProps(child, isWanted)).find(Boolean);
  if (!node?.props) return undefined;
  return isWanted(node.props) ? node.props : findProps(node.props.children, isWanted);
}

const load = startComponentServer();
const windows = {};
const roots = [];
let AppContext;
let createRoot;
let useAppState;
const { fakes, browser } = setupApp(manifest, async () => {
  ({ AppContext } = await load("frame/AppContext.tsx"));
  ({ PromptWindow: windows["edit-prompt"] } = await load("windows/PromptWindow.tsx"));
  ({ ListWindow: windows["edit-list"] } = await load("windows/ListWindow.tsx"));
  ({ SettingsWindow: windows.settings } = await load("windows/SettingsWindow.tsx"));
  ({ createRoot } = await import("react-dom/client"));
  ({ useAppState } = await import("../src/state/useAppState.ts"));
});
beforeEach(() => fakes.localStorage.clear());
afterEach(() =>
  act(() => {
    for (const root of roots.splice(0)) root.unmount();
  }),
);

async function openPage(change = (app) => app) {
  fakes.sessionStorage.clear();
  browser.openAt("");
  const page = {};
  const root = createRoot(new fakes.Element(fakes.document));
  roots.push(root);
  const props = {
    useApp: () => change(useAppState(manifest)),
    AppContext,
    windows,
    onApp: (app) => {
      page.app = app;
    },
    onDialog: (dialog) => {
      page.dialog = dialog;
    },
  };
  await act(() => root.render(createElement(OpenWindow, props)));
  const field = (id) => findProps(page.dialog.props.children, (given) => given.id === id);
  return {
    get app() {
      return page.app;
    },
    get title() {
      return page.dialog.props.title;
    },
    field,
    change: (step) => act(() => step(page.app)),
    show: (request) => act(() => page.app.openWindow(request)),
    type: (id, value) => act(() => field(id).onChange({ target: { value } })),
    save: () => act(() => page.dialog.props.main.run()),
    remove: () => act(() => page.dialog.props.more.props.onClick()),
    get discard() {
      const button = findProps(
        page.dialog.props.children,
        ({ onClick, children }) => onClick && children === "Discard",
      );
      return button && (() => act(() => button.onClick()));
    },
  };
}

test("Settings does not open the profile of the organization as a form", async () => {
  const page = await openPage((app) => ({
    ...app,
    allProfiles: [...app.allProfiles, ORGANIZATION],
  }));
  await page.show({ kind: "settings", profileId: "universal" });
  assert.equal(page.title, "Profile Universal");
  await page.change(({ closeWindow }) => closeWindow());
  await page.show({ kind: "settings", profileId: ORGANIZATION.id });
  assert.equal(page.title, "Settings");
  await page.change(({ saveProfile }) => saveProfile(ORGANIZATION, { use: true }));
  await page.change(({ deleteProfile }) => deleteProfile(ORGANIZATION.id));
  assert.deepEqual(page.app.customProfiles, []);
  assert.equal(page.app.undoOffer, null);
});

const OWN = { existingSlug: null, title: "Mine", summary: "", body: "- first" };
const FORMS = [
  {
    thing: "prompt",
    start: "#/prompts/general",
    routeTo: (slug) => ({ kind: "prompt", slug }),
    source: manifest.prompts[0],
    read: (app) => app.allPrompts.filter(({ isLocal }) => isLocal),
    add: (app) => app.saveLocalPrompt({ ...OWN, category: "Own", slot: "Task", from: null }),
  },
  {
    thing: "list",
    start: "#/vocabulary",
    routeTo: (slug) => ({ kind: "vocab-list", domainSlug: "local", slug }),
    source: manifest.vocabularies[0],
    read: (app) => app.vocab.localVocabs,
    add: (app) => app.vocab.saveLocalVocab({ ...OWN, cluster: "Custom" }),
  },
];

for (const { thing, start, routeTo, source, read, add } of FORMS) {
  describe(`the form of an own ${thing}`, () => {
    const kind = `edit-${thing}`;
    const namesOf = (page) => read(page.app).map(({ slug, title }) => [slug, title]);
    async function openSaved() {
      const page = await openPage();
      let slug;
      await page.change((app) => {
        slug = add(app);
      });
      await page.show({ kind, slug });
      return { page, slug };
    }

    test("Save needs a title and a text", async () => {
      const page = await openPage();
      await page.show({ kind });
      await page.save();
      assert.equal(page.field("own-title")["aria-invalid"], true);
      await page.type("own-title", "Mine");
      await page.save();
      assert.equal(page.field("own-text")["aria-invalid"], true);
      assert.deepEqual(read(page.app), []);
      assert.equal(page.app.window.kind, kind);
    });

    test("Save keeps it once and ends its draft", async () => {
      const page = await openPage();
      await page.show({ kind });
      await page.type("own-title", " Mine ");
      await page.type("own-text", "- one");
      assert.equal(page.app.drafts.values[`${thing}:new`].title, " Mine ");
      await page.save();
      assert.deepEqual(
        read(page.app).map(({ title }) => title),
        ["Mine"],
      );
      assert.deepEqual(page.app.drafts.values, {});
      assert.equal(page.app.window, null);
    });

    test("an edit keeps the address", async () => {
      const { page, slug } = await openSaved();
      await page.type("own-title", "Renamed");
      await page.save();
      assert.deepEqual(namesOf(page), [[slug, "Renamed"]]);
    });

    test("a copy gets an address of its own", async () => {
      const page = await openPage();
      await page.show({ kind, from: source.slug });
      await page.save();
      const [[slug, title]] = namesOf(page);
      assert.match(slug, /^local-/);
      assert.equal(title, `${source.title} (own)`);
    });

    test("Delete leaves no address behind that Back could open", async () => {
      const page = await openPage();
      let slug;
      await page.change((app) => {
        slug = add(app);
      });
      await page.change(({ go }) => go({ kind: "cards" }));
      await page.change(({ go }) => go(routeTo(slug)));
      await page.show({ kind, slug });
      await page.remove();
      assert.deepEqual(read(page.app), []);
      assert.deepEqual(
        [page.app.window, page.app.placeNotice, browser.location.hash],
        [null, null, start],
      );
      assert.ok(!browser.entries.slice(0, browser.position + 1).includes(href(routeTo(slug))));
      await browser.back();
      assert.deepEqual([page.app.route.kind, page.app.placeNotice], ["cards", null]);
    });

    test("Delete on another page stays there", async () => {
      const { page, slug } = await openSaved();
      await page.change(({ closeWindow }) => closeWindow());
      await page.change(({ go }) => go({ kind: "cards" }));
      await page.show({ kind, slug });
      await page.remove();
      assert.deepEqual(read(page.app), []);
      assert.deepEqual([page.app.window, page.app.route.kind], [null, "cards"]);
    });

    test("a title typed back to its start leaves no draft", async () => {
      const { page } = await openSaved();
      await page.type("own-title", "Other");
      await page.type("own-title", "Mine");
      assert.deepEqual(page.app.drafts.values, {});
    });

    test("a draft is shown again, and Discard ends it", async () => {
      const { page, slug } = await openSaved();
      await page.type("own-title", "Other");
      await page.change(({ closeWindow }) => closeWindow());
      await page.show({ kind, slug });
      assert.equal(page.field("own-title").value, "Other");
      await page.discard();
      assert.equal(page.field("own-title").value, "Mine");
      assert.deepEqual(page.app.drafts.values, {});
      assert.equal(page.discard, undefined);
    });

    test("the text stays when another tab deletes it while its title is typed", async () => {
      const { page, slug } = await openSaved();
      await page.type("own-title", "Renamed");
      const stored = JSON.parse(fakes.localStorage.getItem(STATE_KEY));
      const without = { ...stored, localPrompts: [], localVocabs: [] };
      fakes.localStorage.setItem(STATE_KEY, JSON.stringify(without));
      const news = Object.assign(new Event("storage"), { key: STATE_KEY });
      await act(() => fakes.window.dispatchEvent(news));
      assert.deepEqual(read(page.app), []);
      assert.equal(page.field("own-text").value, "- first");
      await page.save();
      assert.deepEqual(namesOf(page), [[slug, "Renamed"]]);
    });
  });
}
