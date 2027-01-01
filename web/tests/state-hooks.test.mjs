import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { isInLibrary } from "../src/domain/addresses.ts";
import {
  createDefaultUniversalProfile,
  createNewProfile,
  createProfileDefaults,
} from "../src/domain/sources.ts";
import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const [FIRST, SECOND, THIRD] = manifest.vocabularies.map((doc) => doc.slug);
const GENERAL = "__general__";
const TASK = "drain-repository-backlog";
const AUDIT = "audit-dependencies";
const PAGE = { from: "prompt-page", slug: GENERAL };
const OWN_LIST = { existingSlug: null, title: "My List", cluster: "", summary: "", body: "- a" };
const OWN_PROMPT = {
  existingSlug: null,
  title: "My Prompt",
  category: "Local",
  slot: "Task",
  summary: "",
  body: "Do {{THING}}",
  from: null,
};

describe("the state of the page", () => {
  let loadPersistedState;
  let useProfilesState;
  let useVocabularyState;
  let useWork;
  const { fakes, browser, renderHook, openTab, reloadTab } = setupApp(manifest, async () => {
    ({ loadPersistedState } = await import("../src/state/storage.ts"));
    ({ useProfilesState } = await import("../src/state/useProfilesState.ts"));
    ({ useVocabularyState } = await import("../src/state/useVocabularyState.ts"));
    ({ useWork } = await import("../src/state/useWork.ts"));
  });
  beforeEach(() => fakes.localStorage.clear());

  const saveState = (state) =>
    fakes.localStorage.setItem("agent_prompts_state_v1", JSON.stringify(state));
  const saidBy = (tab) => tab.current.describeStatus(null).text;

  async function renderVocabulary(saved = {}) {
    saveState(saved);
    const hook = await renderHook(() =>
      useVocabularyState({ manifest, session: useWork(), say: () => {} }),
    );
    return { hook };
  }

  test("a saved preset is offered with the lists that exist", async () => {
    const presets = [
      { id: "a", name: "A", summary: "", slugs: [FIRST, "missing"], domainSlug: null },
      { id: "b", name: "B", summary: "", slugs: ["missing"], domainSlug: null },
    ];
    const { hook } = await renderVocabulary({ customVocabPresets: presets });
    assert.deepEqual(
      hook.current.customVocabPresets.map(({ id, slugs }) => [id, slugs]),
      [["a", [FIRST]]],
    );
  });

  test("own lists and presets with the same name keep apart, and a preset needs a list", async (t) => {
    t.mock.timers.enable({ apis: ["Date"], now: 5000 });
    const { hook } = await renderVocabulary();
    const ids = [];
    for (const list of [FIRST, SECOND, "missing"]) {
      await act(() => ids.push(hook.current.saveCustomPreset(" Twin ", ["missing", list])));
      await act(() => hook.current.saveLocalVocab(OWN_LIST));
      t.mock.timers.tick(1000);
    }
    const { customVocabPresets, localVocabs } = hook.current;
    assert.deepEqual(
      customVocabPresets.map(({ id, name, slugs }) => [id, name, slugs]),
      [
        [ids[0], "Twin", [FIRST]],
        [ids[1], "Twin", [SECOND]],
      ],
    );
    assert.equal(ids[2], null);
    assert.equal(new Set(ids).size, 3);
    assert.equal(isInLibrary({ kind: "vocab-preset", presetId: ids[0] }, manifest), false);
    assert.equal(new Set(localVocabs.map(({ slug }) => slug)).size, 3);
    assert.match(localVocabs[0].slug, /^local-my-list-/);
  });

  test("unreadable saved data is kept until a real change, then saving resumes", async (t) => {
    const key = "agent_prompts_state_v1";
    const stored = () => fakes.localStorage.getItem(key);
    t.after(() => fakes.localStorage.setItem(key, ""));
    fakes.localStorage.setItem(key, "{broken");
    const hook = await openTab();
    assert.equal(hook.current.notice, "unreadable");

    await browser.press("#/prompts/audit-dependencies");
    assert.equal(stored(), "{broken");

    await act(() => hook.current.togglePin("review-code"));
    assert.equal(JSON.parse(stored()).selectedSlug, "audit-dependencies");
    assert.equal(hook.current.notice, null);

    await browser.press("#/prompts/drain-repository-backlog");
    assert.equal(JSON.parse(stored()).selectedSlug, "drain-repository-backlog");
  });

  test("deleting a profile keeps the session's settings", async () => {
    const mine = { ...createDefaultUniversalProfile(), builtin: false };
    saveState({ customProfiles: ["a", "b"].map((id) => ({ ...mine, id })), activeProfileId: "a" });
    const hook = await openTab();
    await act(() => hook.current.patchSession({ harness: "codex" }));
    for (const [id, expected] of [
      ["b", "a"],
      ["a", "universal"],
    ]) {
      await act(() => hook.current.deleteProfile(id));
      assert.equal(hook.current.activeProfile.id, expected);
      assert.equal(hook.current.sessionOverrides.harness, "codex");
    }
  });

  test("saved state is serialized only when a saved field changes", async (t) => {
    const hook = await openTab();
    await browser.press("#/prompts/audit-dependencies");
    const stringify = t.mock.method(JSON, "stringify");
    const countStateWrites = () =>
      stringify.mock.calls.filter(({ arguments: [value] }) => value?.localVocabs).length;
    await act(() => hook.current.openWindow({ kind: "search" }));
    await act(() => hook.current.cards.toggleSelect(manifest.cards[0].slug));
    assert.equal(countStateWrites(), 0);
    await act(() => hook.current.togglePin("review-code"));
    assert.equal(countStateWrites(), 1);
    assert.ok(loadPersistedState().pinned.includes("review-code"));
  });

  test("a new profile starts from the default settings and deleted lists leave every profile", async () => {
    const created = createNewProfile();
    assert.deepEqual(created, { ...createProfileDefaults(), id: created.id, name: "New profile" });

    const list = { slug: "local-a-1", title: "A", content: "# A\n\n- term" };
    saveState({ localVocabs: [list] });
    const hook = await openTab();
    await act(() =>
      hook.current.saveProfile({ ...created, defaultVocabs: [list.slug, SECOND] }, { use: true }),
    );
    const universal = { ...hook.current.universalProfile, defaultVocabs: [THIRD] };
    await act(() => hook.current.saveProfile(universal));
    const saved = hook.current.universalProfile;
    assert.deepEqual(saved, universal);
    await act(() => hook.current.vocab.deleteLocalVocab(list.slug));
    assert.deepEqual(hook.current.customProfiles.at(-1).defaultVocabs, [SECOND]);
    assert.equal(hook.current.universalProfile, saved);
    await act(() => hook.current.undoLastStep());
    assert.deepEqual(hook.current.customProfiles.at(-1).defaultVocabs, [list.slug, SECOND]);
  });

  test("useProfilesState handles the life of remote overrides", async (t) => {
    const prevFetch = globalThis.fetch;
    let fetchHandler = async () => ({ ok: true, text: async () => "  org rules  " });
    globalThis.fetch = (url, init) => fetchHandler(url, init);
    t.after(() => {
      globalThis.fetch = prevFetch;
    });

    const said = [];
    const flush = () => act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    const orgUrl = "https://org.example.test/overrides.md";
    saveState({ orgOptInEnabled: true });
    const hook = await renderHook(() =>
      useProfilesState({
        session: useWork(),
        say: (text, tone) => said.push({ text, tone }),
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
    assert.ok(said.some(({ text, tone }) => tone === "danger" && /503/.test(text)));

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
  });

  describe("lists", () => {
    test("they are on for every page and every prompt, known ones once and in order", async () => {
      const tab = await openTab();
      await act(() => tab.current.lists.setOn([SECOND, "missing", SECOND], true));
      await act(() => tab.current.lists.setOn([FIRST, SECOND], true));
      assert.deepEqual(tab.current.lists.on, [SECOND, FIRST]);
      assert.match(saidBy(tab), /^Switched on “/);
      await browser.press(`#/prompts/${AUDIT}`);
      const { parts } = tab.current.copies.page;
      const { items } = parts.find(({ kind }) => kind === "lists");
      assert.deepEqual(
        items.map(({ slug }) => slug),
        [SECOND, FIRST],
      );
    });

    test("one switched off counts from the lists of the profile", async () => {
      const profile = { ...createNewProfile(), id: "custom-1", defaultVocabs: [FIRST, SECOND] };
      saveState({ customProfiles: [profile], activeProfileId: "custom-1" });
      const tab = await openTab();
      assert.deepEqual(tab.current.lists.on, [FIRST, SECOND]);
      await act(() => tab.current.lists.setOn([FIRST], false));
      assert.deepEqual(tab.current.lists.on, [SECOND]);
      await act(() => tab.current.lists.setOn([SECOND], false));
      assert.deepEqual(tab.current.lists.on, []);
      await act(() => tab.current.startOver());
      assert.deepEqual(tab.current.lists.on, [FIRST, SECOND]);
    });

    test("ticks change what a copy of the list holds, on every page", async () => {
      const tab = await openTab();
      const text = () => tab.current.copies.preview(PAGE).text;
      await act(() => tab.current.lists.setOn([FIRST], true));
      const whole = text();
      const [term] = tab.current.vocab.allVocabs
        .find(({ slug }) => slug === FIRST)
        .content.matchAll(/^- (?:\*\*)?([^(*\n]+)/gm);
      const id = `${tab.current.attachedVocabs[0].headings[0].toLowerCase().replaceAll(" ", "-")}:0`;
      await act(() => tab.current.lists.setTicks(FIRST, [id]));
      assert.ok(text().includes(term[1].trim()), term[1]);
      assert.notEqual(text(), whole);
      assert.match(saidBy(tab), /^Ticked 1 term in “/);
      await act(() => tab.current.undoLastStep());
      assert.equal(text(), whole);
    });

    test("an edit of an own list leaves the ticks on their terms", async () => {
      const tab = await openTab();
      const save = async (existingSlug, body) => {
        let slug;
        await act(() => {
          slug = tab.current.vocab.saveLocalVocab({ ...OWN_LIST, existingSlug, body });
        });
        return slug;
      };
      const slug = await save(null, "## Core\n\n- One\n- Two (old)\n- Three");
      await act(() => tab.current.lists.setTicks(slug, ["core:1"]));
      await save(slug, "## Core\n\n- Two (new)\n- Three");
      assert.deepEqual(tab.current.lists.ticks, { [slug]: ["core:0"] });
      await act(() => tab.current.undoLastStep());
      assert.deepEqual(tab.current.lists.ticks, { [slug]: ["core:1"] });
      await save(slug, "## Core\n\n- Three");
      assert.deepEqual(tab.current.lists.ticks, {});
    });

    test("a deleted own list leaves every choice, and Undo returns it to all of them", async () => {
      const tab = await openTab();
      let slug;
      await act(() => {
        slug = tab.current.vocab.saveLocalVocab(OWN_LIST);
      });
      await act(() => tab.current.lists.setOn([slug, FIRST], true));
      await act(() => tab.current.lists.setTicks(slug, ["my-list:0"]));
      await act(() => tab.current.vocab.saveCustomPreset("Pack", [slug]));
      const read = () => [
        tab.current.lists.on,
        Object.keys(tab.current.lists.ticks),
        tab.current.vocab.customVocabPresets.length,
      ];
      const before = read();
      await act(() => tab.current.vocab.deleteLocalVocab(slug));
      assert.deepEqual(read(), [[FIRST], [], 0]);
      await act(() => tab.current.undoLastStep());
      assert.deepEqual(read(), before);
    });
  });

  describe("the parts of the bar", () => {
    test("each one leaves out alone, says so and comes back", async () => {
      const [card] = manifest.cards;
      saveState({ temporaryRules: "- mine" });
      const tab = await openTab(`#/prompts/${AUDIT}`);
      const request = { from: "prompt-page", slug: AUDIT };
      await act(() => tab.current.cards.toggleSelect(card.slug));
      await act(() => tab.current.lists.setOn([FIRST], true));
      await act(() => tab.current.setParam(AUDIT, "SCOPE", "web/"));
      await act(() => tab.current.patchSession({ harness: "codex" }));
      const text = () => tab.current.copies.preview(request).text;
      const whole = text();
      for (const change of [
        { kind: "card-off", slug: card.slug },
        { kind: "list-off", slug: FIRST },
        { kind: "reset-value", name: "SCOPE" },
        { kind: "reset-setting", name: "harness" },
        { kind: "rules-off" },
      ]) {
        await act(() => tab.current.changePart(change, request));
        assert.notEqual(text(), whole, change.kind);
        assert.notEqual(tab.current.announcement.text, "", change.kind);
        await act(() => tab.current.undoLastStep());
        assert.equal(text(), whole, change.kind);
      }
    });

    test("the task is cleared on the prompt that the copy takes", async () => {
      const tab = await openTab();
      await act(() => tab.current.setParam(GENERAL, "TASK_BRIEF", "Fix it"));
      await act(() => tab.current.changePart({ kind: "clear-task" }, PAGE));
      assert.doesNotMatch(tab.current.copies.page.text, /Fix it/);
      await act(() => tab.current.undoLastStep());
      assert.match(tab.current.copies.page.text, /Fix it/);
    });
  });

  test("Start over clears everything of the tab and nothing that is saved", async () => {
    saveState({ temporaryRules: "- mine", pinned: [TASK] });
    const tab = await openTab();
    assert.equal(tab.current.canStartOver, false);
    const fresh = tab.current.copies.page.text;
    await act(() => tab.current.cards.toggleSelect(manifest.cards[0].slug));
    await act(() => tab.current.lists.setOn([FIRST], true));
    await act(() => tab.current.lists.setTicks(FIRST, ["x:0"]));
    await act(() => tab.current.setParam(GENERAL, "TASK_BRIEF", "Fix it"));
    await act(() => tab.current.setParam(AUDIT, "SCOPE", "web/"));
    await act(() => tab.current.setPermission(GENERAL, "read-only"));
    await act(() => tab.current.cards.ownRules.setIncluded(false));
    const whole = tab.current.copies.page.text;
    await act(() => tab.current.startOver());
    assert.equal(
      saidBy(tab),
      "Started over: 1 card, 1 list, the ticked terms, the task, 1 value and the settings of 1 prompt cleared; your rules are on again",
    );
    assert.equal(tab.current.copies.page.text, fresh);
    assert.equal(tab.current.canStartOver, false);
    assert.deepEqual([...tab.current.pinned], [TASK]);
    assert.equal(tab.current.cards.temporaryRules, "- mine");
    await act(() => tab.current.undoLastStep());
    assert.equal(tab.current.copies.page.text, whole);
    assert.equal(tab.current.paramValues[AUDIT].SCOPE, "web/");
  });

  describe("own prompts", () => {
    test("one is saved, changed, deleted and brought back with its pin", async () => {
      const tab = await openTab();
      let slug;
      await act(() => {
        slug = tab.current.saveLocalPrompt(OWN_PROMPT);
      });
      assert.match(slug, /^local-my-prompt-/);
      await browser.press(`#/prompts/${slug}`);
      assert.equal(tab.current.selectedItem.title, "My Prompt");
      await act(() =>
        tab.current.saveLocalPrompt({ ...OWN_PROMPT, existingSlug: slug, title: "Renamed" }),
      );
      assert.equal(tab.current.selectedItem.title, "Renamed");
      assert.equal(tab.current.selectedItem.slug, slug);
      await act(() => tab.current.togglePin(slug));
      await act(() => {
        tab.current.deleteLocalPrompt(slug);
        tab.current.go({ kind: "prompt", slug: GENERAL });
      });
      assert.equal(saidBy(tab), "Deleted “Renamed”");
      assert.equal(tab.current.placeNotice, null);
      assert.equal(tab.current.pinned.has(slug), false);
      await act(() => tab.current.undoLastStep());
      assert.equal(tab.current.pinned.has(slug), true);
      assert.ok(tab.current.allPrompts.some((item) => item.slug === slug));
    });

    test("a duplicate keeps the defaults of the fields that it still has", async () => {
      const tab = await openTab();
      const source = manifest.prompts.find((item) =>
        item.params.some(({ name, default: value }) => name === "SCOPE" && value),
      );
      let slug;
      await act(() => {
        slug = tab.current.saveLocalPrompt({
          ...OWN_PROMPT,
          body: "Look at {{SCOPE}} and {{OTHER}}",
          from: source.slug,
        });
      });
      const { params } = tab.current.allPrompts.find((item) => item.slug === slug);
      assert.deepEqual(
        params.map(({ name }) => name),
        ["SCOPE", "OTHER"],
      );
      const [scope] = params;
      assert.equal(scope.default, source.params.find(({ name }) => name === "SCOPE").default);
    });
  });

  test("a button in a rule sets the coding agent of the last prompt and opens it", async () => {
    const tab = await openTab(`#/prompts/${AUDIT}`);
    await browser.press("#/rules");
    await act(() =>
      tab.current.applyRuleBindAction({ type: "use-adapter", slug: "codex", label: "Codex" }),
    );
    assert.equal(tab.current.selectedItem.slug, AUDIT);
    assert.equal(tab.current.sessionOverrides.harness, "codex");
  });

  test("the last backup is remembered and says when something changed since", async (t) => {
    t.mock.method(URL, "createObjectURL", () => "blob:x");
    t.mock.method(URL, "revokeObjectURL", () => {});
    fakes.document.createElement = () => ({ click() {} });
    t.after(() => delete fakes.document.createElement);
    const tab = await openTab();
    assert.equal(tab.current.lastBackup, null);
    await act(() => tab.current.handleExportJson());
    assert.equal(tab.current.lastBackup.changedSince, false);
    await act(() => tab.current.cards.toggleSelect(manifest.cards[0].slug));
    assert.equal(tab.current.lastBackup.changedSince, false);
    await act(() => tab.current.cards.setTemporaryRules("- new"));
    const reloaded = await reloadTab();
    assert.equal(reloaded.current.lastBackup.changedSince, true);
  });

  test("a reload alone does not count as a change since the last backup", async (t) => {
    t.mock.method(URL, "createObjectURL", () => "blob:x");
    t.mock.method(URL, "revokeObjectURL", () => {});
    fakes.document.createElement = () => ({ click() {} });
    t.after(() => delete fakes.document.createElement);
    const tab = await openTab();
    await act(() => {
      tab.current.saveProfile(createNewProfile());
      tab.current.saveLocalPrompt(OWN_PROMPT);
      const list = tab.current.vocab.saveLocalVocab(OWN_LIST);
      tab.current.vocab.saveCustomPreset("Pack", [FIRST, list]);
      tab.current.cards.setTemporaryRules("- mine");
    });
    await act(() => tab.current.handleExportJson());
    const reloaded = await reloadTab();
    assert.equal(reloaded.current.customProfiles.length, 1);
    assert.equal(reloaded.current.lastBackup.changedSince, false);
  });

  test("unreadable data is saved to a file also when no copy of it could be kept", async (t) => {
    const { setItem } = fakes.localStorage;
    const copyKey = "agent_prompts_state_v1_unreadable";
    setItem("agent_prompts_state_v1", "{broken now");
    setItem(copyKey, "{broken long ago");
    fakes.localStorage.setItem = (key, value) => {
      if (key === copyKey) throw new Error("full");
      setItem(key, value);
    };
    fakes.document.createElement = () => ({ click() {} });
    t.after(() => {
      fakes.localStorage.setItem = setItem;
      delete fakes.document.createElement;
    });
    const blobs = [];
    t.mock.method(URL, "createObjectURL", (blob) => {
      blobs.push(blob);
      return "blob:x";
    });
    t.mock.method(URL, "revokeObjectURL", () => {});
    const tab = await openTab();
    await act(() => tab.current.exportUnreadable());
    assert.equal(await blobs[0].text(), "{broken now");
    assert.equal(tab.current.notice, null);
  });

  test("unreadable data that is gone is not reported as saved", async (t) => {
    fakes.localStorage.setItem("agent_prompts_state_v1", "{broken");
    const createUrl = t.mock.method(URL, "createObjectURL", () => "blob:x");
    const tab = await openTab();
    fakes.localStorage.clear();
    await act(() => tab.current.exportUnreadable());
    assert.equal(createUrl.mock.callCount(), 0);
    assert.equal(tab.current.notice, "unreadable");
    assert.match(saidBy(tab), /no longer in this browser/);
  });

  test("a change of the theme sets no class that no style sheet knows", async (t) => {
    const { classList, dataset } = fakes.document.documentElement;
    const add = t.mock.method(classList, "add");
    const tab = await openTab();
    await act(() => tab.current.setThemeMode("dark"));
    assert.equal(dataset.theme, "dark");
    assert.equal(add.mock.callCount(), 0);
  });

  test("the look and the search key are kept in this browser", async () => {
    const tab = await openTab();
    assert.equal(tab.current.slashOpensSearch, true);
    await act(() => tab.current.setSlashOpensSearch(false));
    await act(() => tab.current.setThemeMode("dark"));
    const { slashOpensSearch, themeMode } = (await openTab()).current;
    assert.deepEqual([slashOpensSearch, themeMode], [false, "dark"]);
  });

  test("a double click on a switch counts once on the whole page", async () => {
    await openTab();
    const pin = { matches: () => true, closest: () => pin };
    const click = (timeStamp) => {
      const event = new Event("click", { cancelable: true });
      const fields = { target: pin, timeStamp, detail: 1, clientX: 5, clientY: 5 };
      for (const [name, value] of Object.entries(fields)) {
        Object.defineProperty(event, name, { value });
      }
      return fakes.document.dispatchEvent(event);
    };
    assert.deepEqual([click(1000), click(1120), click(2000)], [true, false, true]);
  });
});
