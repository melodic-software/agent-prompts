import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";

import {
  act,
  installRoutingFakes as installHarnessRoutingFakes,
  registerViteEnvHook,
  setupHookHarness,
} from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const [FIRST, SECOND, THIRD] = manifest.vocabularies.map((doc) => doc.slug);
const [CARD_A, CARD_B] = manifest.cards.map((card) => card.slug);
const TASK = "drain-repository-backlog";
const lines = (count, word = "rule") =>
  Array.from({ length: count }, (_, index) => `- ${word} ${index + 1} says something`).join("\n");
const RULES = lines(130);

describe("keeping work", () => {
  let viteEnvHook;
  let useAppState;
  const { fakes, renderHook, reloadHook } = setupHookHarness(async () => {
    viteEnvHook = registerViteEnvHook();
    ({ useAppState } = await import("../src/state/useAppState.ts"));
  });
  after(() => viteEnvHook.deregister());
  beforeEach(() => fakes.localStorage.clear());

  const openTab = () => renderHook(() => useAppState(manifest));
  const reloadTab = () => reloadHook(() => useAppState(manifest));
  const stored = () => JSON.parse(fakes.localStorage.getItem(STATE_KEY));
  const save = (state) => fakes.localStorage.setItem(STATE_KEY, JSON.stringify(state));
  const tellTabs = (key = STATE_KEY) =>
    act(() => fakes.window.dispatchEvent(Object.assign(new Event("storage"), { key })));

  function failWrites(t, isBlocked) {
    const { setItem } = fakes.localStorage;
    let failing = true;
    fakes.localStorage.setItem = (key, value) => {
      if (failing && isBlocked(key, value)) {
        throw Object.assign(new Error("full"), { name: "QuotaExceededError" });
      }
      return setItem(key, value);
    };
    t.after(() => {
      fakes.localStorage.setItem = setItem;
    });
    return () => {
      failing = false;
    };
  }

  function catchCopies(t) {
    const copied = [];
    const area = { style: {}, setAttribute() {}, select() {} };
    const added = {
      createElement: () => area,
      body: { appendChild() {}, removeChild() {} },
      execCommand: () => copied.push(area.value) > 0,
    };
    Object.assign(fakes.document, added);
    t.after(() => {
      for (const name of Object.keys(added)) delete fakes.document[name];
    });
    return copied;
  }

  describe("several tabs", () => {
    test("a tab writes only what it changed", async () => {
      save({ pinned: [] });
      const a = await openTab();
      const b = await openTab();
      await act(() => a.current.cards.setTemporaryRules("newest text"));
      await act(() => a.current.togglePin("review-code"));
      await act(() => b.current.togglePin(TASK));
      assert.equal(stored().temporaryRules, "newest text");
      assert.deepEqual(stored().pinned, ["review-code", TASK]);
    });

    test("changes in one tab reach the other and leave its own choices alone", async () => {
      save({ customProfiles: [{ id: "custom-1", name: "Mine" }] });
      const a = await openTab();
      const b = await openTab();
      await act(() => b.current.setSelectedSlug("review-code"));
      await act(() => {
        a.current.cards.setTemporaryRules("from A");
        a.current.setSelectedSlug(TASK);
        a.current.selectProfile("custom-1");
      });
      await tellTabs();
      assert.equal(b.current.cards.temporaryRules, "from A");
      assert.equal(b.current.selectedSlug, "review-code");
      assert.equal(b.current.activeProfile.id, "universal");
      assert.equal((await openTab()).current.activeProfile.id, "custom-1");
    });

    test("news does not change the text under the cursor and nobody's text is lost", async (t) => {
      t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
      const a = await openTab();
      const b = await openTab();
      await act(() => a.current.cards.setTemporaryRules("written in A"));
      await act(() => b.current.cards.setTemporaryRules("written in B"));
      await tellTabs();
      assert.equal(a.current.cards.temporaryRules, "written in A");
      await act(() => t.mock.timers.tick(1000));
      assert.equal(a.current.cards.temporaryRules, "written in B");
      const { versions, restore } = a.current.cards.ownRules;
      assert.deepEqual(
        versions.map(({ text }) => text),
        ["written in A"],
      );
      await act(() => restore(versions[0]));
      assert.equal(stored().temporaryRules, "written in A");
    });

    test("a tab says so when its profile was deleted elsewhere", async () => {
      save({ customProfiles: [{ id: "custom-1", name: "Mine" }], activeProfileId: "custom-1" });
      const a = await openTab();
      const b = await openTab();
      await act(() => a.current.deleteProfile("custom-1"));
      await tellTabs();
      assert.equal(b.current.activeProfile.id, "universal");
      assert.match(b.current.toast.message, /"Mine" was deleted\. This tab uses "Universal"/);
    });

    test("an older build that writes its whole state does not take the own rules away", async (t) => {
      t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
      const a = await openTab();
      await act(() => a.current.cards.setTemporaryRules(RULES));
      save({ ...stored(), temporaryRules: "" });
      t.mock.timers.tick(1000);
      await tellTabs();
      assert.equal(a.current.cards.temporaryRules, "");
      const { loss, restore } = a.current.cards.ownRules;
      await act(() => restore(loss.version));
      assert.equal(stored().temporaryRules, RULES);
    });
  });

  describe("own rules", () => {
    for (const [name, lose] of [
      ["cleared", (app) => app.cards.setTemporaryRules("")],
      ["pasted over", (app) => app.cards.setTemporaryRules("one line")],
    ]) {
      test(`rules that were ${name} come back after another change, a copy and a reload`, async (t) => {
        const copied = catchCopies(t);
        save({ temporaryRules: RULES });
        const a = await openTab();
        await act(() => lose(a.current));
        await act(() => a.current.togglePin(TASK));
        await act(() => a.current.copyText("text", "Copied"));
        assert.deepEqual(copied, ["text"]);
        const b = await reloadTab();
        const { loss, restore } = b.current.cards.ownRules;
        assert.equal(loss.linesBefore, 130);
        assert.equal(loss.linesNow, name === "cleared" ? 0 : 1);
        await act(() => restore(loss.version));
        assert.equal(b.current.cards.temporaryRules, RULES);
        assert.equal(b.current.cards.ownRules.loss, null);
        const before = name === "cleared" ? "" : "one line";
        await act(() => b.current.undoLastStep());
        assert.equal(b.current.cards.temporaryRules, before);
      });
    }

    test("deleting key by key is one loss of the whole text", async () => {
      const text = lines(6);
      save({ temporaryRules: text });
      const a = await openTab();
      for (let end = text.length - 1; end >= 0; end -= 1) {
        await act(() => a.current.cards.setTemporaryRules(text.slice(0, end)));
      }
      const { versions } = a.current.cards.ownRules;
      assert.equal(versions[0].text, text);
      assert.equal(versions.length, 1);
      assert.equal(
        a.current.undoOffer.label,
        "Removed most of the temporary rules (6 lines before)",
      );
      await act(() => a.current.undoLastStep());
      assert.equal(a.current.cards.temporaryRules, text);
    });

    test("a small edit says nothing", async () => {
      save({ temporaryRules: RULES });
      const a = await openTab();
      await act(() => a.current.cards.setTemporaryRules(lines(128)));
      assert.equal(a.current.cards.ownRules.loss, null);
      assert.equal(a.current.undoOffer, null);
      assert.deepEqual(a.current.cards.ownRules.versions, []);
    });

    test("three losses in a row are all kept, and Keep ends the warning", async () => {
      const a = await openTab();
      const texts = ["alpha", "beta", "gamma"].map((word) => lines(8, word));
      for (const text of texts) {
        await act(() => a.current.cards.setTemporaryRules(text));
        await act(() => a.current.cards.setTemporaryRules(""));
      }
      const b = await reloadTab();
      assert.deepEqual(
        b.current.cards.ownRules.versions.map(({ text }) => text),
        texts.toReversed(),
      );
      assert.ok(b.current.cards.ownRules.loss);
      await act(() => b.current.cards.ownRules.keepCurrent());
      assert.equal(b.current.cards.ownRules.loss, null);
      assert.equal((await reloadTab()).current.cards.ownRules.loss, null);
    });

    test("the browser's own undo in the field takes the offer back", async () => {
      save({ temporaryRules: RULES });
      const a = await openTab();
      await act(() => a.current.cards.setTemporaryRules(""));
      assert.ok(a.current.undoOffer);
      await act(() => a.current.cards.setTemporaryRules(RULES));
      assert.equal(a.current.undoOffer, null);
      assert.equal(a.current.cards.ownRules.loss, null);
    });

    test("they can stay out of this tab and stay saved", async () => {
      save({ temporaryRules: RULES });
      const a = await openTab();
      assert.match(a.current.cards.addendum, /rule 130/);
      await act(() => a.current.cards.ownRules.setIncluded(false));
      assert.equal(a.current.cards.addendum, "");
      assert.equal((await reloadTab()).current.cards.addendum, "");
      assert.equal(stored().temporaryRules, RULES);
      assert.match((await openTab()).current.cards.addendum, /rule 130/);
    });
  });

  describe("undo", () => {
    test("cleared cards come back, also after a copy and a reload", async (t) => {
      catchCopies(t);
      save({ temporaryRules: "my rules" });
      const a = await openTab();
      await act(() => a.current.cards.toggleSelect(CARD_A));
      await act(() => a.current.cards.toggleSelect(CARD_B));
      await act(() => a.current.cards.clearSelection());
      await act(() => a.current.copyText("text", "Copied"));
      assert.equal(a.current.undoOffer.label, "Cleared 2 cards");
      const b = await reloadTab();
      assert.equal(b.current.undoOffer.label, "Cleared 2 cards");
      await act(() => b.current.undoLastStep());
      assert.deepEqual(b.current.cards.selectedSlugs, [CARD_A, CARD_B]);
      assert.equal(b.current.cards.temporaryRules, "my rules");
      assert.equal(b.current.undoOffer, null);
    });

    test("it takes back its own step and leaves later changes alone", async () => {
      save({ pinned: [TASK], temporaryRules: "rules" });
      const a = await openTab();
      const prompt = { title: "Mine", category: "C", slot: "Task", summary: "s", body: "b" };
      await act(() => a.current.saveLocalPrompt({ existingSlug: null, ...prompt }));
      const slug = a.current.selectedSlug;
      await act(() => a.current.deleteLocalPrompt(slug));
      await act(() => a.current.togglePin("review-code"));
      await act(() => a.current.cards.setTemporaryRules("rules and more"));
      await act(() => a.current.undoLastStep());
      assert.deepEqual(
        stored().localPrompts.map((item) => item.slug),
        [slug],
      );
      assert.deepEqual(new Set(stored().pinned), new Set([slug, TASK, "review-code"]));
      assert.equal(stored().temporaryRules, "rules and more");
    });

    test("a step that changes nothing is no step", async () => {
      const a = await openTab();
      await act(() => {
        a.current.cards.clearSelection();
        a.current.vocab.clearVocabSelection();
        a.current.resetSession();
        a.current.selectProfile("universal");
      });
      assert.equal(a.current.undoOffer, null);
    });

    test("dismissing ends the offer and not the history", async () => {
      const a = await openTab();
      await act(() => a.current.cards.toggleSelect(CARD_A));
      await act(() => a.current.cards.clearSelection());
      await act(() => a.current.dismissUndo());
      assert.equal(a.current.undoOffer, null);
      await act(() => a.current.undoLastStep());
      assert.deepEqual(a.current.cards.selectedSlugs, [CARD_A]);
    });
  });

  describe("the set of a tab", () => {
    test("a reload keeps it and a new tab starts without it", async () => {
      const a = await openTab();
      await act(() => {
        a.current.cards.toggleSelect(CARD_A);
        a.current.vocab.addPresetToSelection([FIRST]);
        a.current.vocab.setTickedTerms(FIRST, ["x:0"]);
        a.current.vocab.setVocabCopyMode("urls");
        a.current.setParam(TASK, "SCOPE", "web/");
        a.current.patchSession({ harness: "codex", vocabs: [SECOND], deliveryMode: "read-only" });
        a.current.drafts.write("prompt:new", { title: "Half" });
      });
      const read = ({ current }) => ({
        cards: current.cards.selectedSlugs,
        lists: current.vocab.selectedVocabIds,
        ticked: current.vocab.tickedTerms,
        mode: current.vocab.vocabCopyMode,
        values: current.paramValues,
        settings: current.sessionOverrides,
        drafts: current.drafts.values,
      });
      const expected = read(a);
      const reloaded = await reloadTab();
      assert.deepEqual(read(reloaded), expected);
      assert.equal(reloaded.current.sessionOverrides.deliveryMode, "read-only");
      const fresh = read(await openTab());
      assert.deepEqual([fresh.cards, fresh.lists, fresh.values], [[], [], {}]);
      assert.deepEqual([fresh.ticked, fresh.drafts, fresh.mode], [{}, {}, "terms"]);
      assert.equal(fresh.settings.deliveryMode, null);
    });

    test("end-to-end ends with a reload, says so, and Undo does not bring it back", async () => {
      const a = await openTab();
      await act(() => a.current.patchSession({ deliveryMode: "end-to-end", harness: "codex" }));
      await act(() => a.current.setParam("review-code", "DELIVERY_MODE", "end-to-end"));
      await act(() => a.current.patchSession({ deliveryMode: "end-to-end" }));
      await act(() => a.current.resetSession());
      await act(() => a.current.undoLastStep());
      await act(() => a.current.resetSession());
      const early = await reloadTab();
      await act(() => early.current.undoLastStep());
      assert.equal(early.current.sessionOverrides.deliveryMode, null);
      assert.equal(early.current.sessionOverrides.harness, "codex");

      await act(() => early.current.patchSession({ deliveryMode: "end-to-end" }));
      const late = await reloadTab();
      assert.equal(late.current.sessionOverrides.deliveryMode, null);
      assert.equal(late.current.sessionOverrides.harness, "codex");
      assert.match(late.current.toast.message, /The reload ended end-to-end/);
      assert.equal(late.current.paramValues["review-code"]?.DELIVERY_MODE, undefined);
    });

    test("Back keeps the cards; a link switches on exactly its own", async (t) => {
      const env = installHarnessRoutingFakes(fakes, t, "#/cards");
      const a = await openTab();
      const entry = env.currentEntry();
      await act(() => a.current.cards.toggleSelect(CARD_A));
      await act(() => a.current.setNav("guides"));
      const { length } = env.scrolled;
      await env.traverse(entry);
      assert.equal(a.current.nav, "cards");
      assert.deepEqual(a.current.cards.selectedSlugs, [CARD_A]);
      assert.equal(env.scrolled.length, length);

      await env.openLink(`#/cards?sel=${CARD_B}`);
      assert.deepEqual(a.current.cards.selectedSlugs, [CARD_B]);
      assert.equal(a.current.toast.message, "The link switched on 1 card");
      await act(() => a.current.toast.action.onAction());
      assert.deepEqual(a.current.cards.selectedSlugs, [CARD_A]);

      await env.openLink("#/cards?stage=anytime");
      assert.deepEqual(a.current.cards.selectedSlugs, [CARD_A]);
    });

    test("attaching and choosing a preset add to what is there", async () => {
      const a = await openTab();
      await act(() => a.current.attachVocabsToComposer([FIRST]));
      await act(() => a.current.attachVocabsToComposer([SECOND]));
      assert.deepEqual(a.current.sessionOverrides.vocabs, [FIRST, SECOND]);
      assert.equal(a.current.toast.message, "Attached 1 vocabulary list to Composer, 2 in all");
      await act(() => a.current.vocab.addPresetToSelection([FIRST]));
      await act(() => a.current.vocab.addPresetToSelection([THIRD]));
      assert.deepEqual(a.current.vocab.selectedVocabIds, [FIRST, THIRD]);
    });

    test("another profile says which settings it ends; the same one ends nothing", async () => {
      save({ customProfiles: [{ id: "custom-1", name: "Mine" }] });
      const a = await openTab();
      await act(() => a.current.patchSession({ deliveryMode: "read-only", scope: "web/" }));
      await act(() => a.current.selectProfile("universal"));
      assert.equal(a.current.sessionOverrides.deliveryMode, "read-only");
      await act(() => a.current.selectProfile("custom-1"));
      assert.equal(
        a.current.toast.message,
        'Switched profile to "Mine", removed: delivery mode read-only, scope',
      );
      await act(() => a.current.undoLastStep());
      assert.equal(a.current.activeProfile.id, "universal");
      assert.equal(a.current.sessionOverrides.deliveryMode, "read-only");
    });

    test("saving a profile that is not in use keeps the one in use", async () => {
      const mine = { id: "custom-1", name: "Mine" };
      save({ customProfiles: [mine] });
      const a = await openTab();
      const [profile] = a.current.customProfiles;
      await act(() => a.current.patchSession({ harness: "codex" }));
      await act(() => a.current.saveProfile({ ...profile, defaultScope: "docs/" }));
      assert.equal(stored().customProfiles[0].defaultScope, "docs/");
      assert.equal(a.current.activeProfile.id, "universal");
      assert.equal(a.current.sessionOverrides.harness, "codex");
      await act(() => a.current.saveProfile(profile, { use: true }));
      assert.equal(a.current.activeProfile.id, "custom-1");
    });

    test("a copy from the list of prompts has no typed value", async (t) => {
      const copied = catchCopies(t);
      const a = await openTab();
      await act(() => a.current.setParam(TASK, "SCOPE", "private-client-scope"));
      const item = a.current.allPrompts.find(({ slug }) => slug === TASK);
      await act(() => a.current.quickCopy(item));
      assert.equal(copied.length, 1);
      assert.doesNotMatch(copied[0], /private-client-scope/);
    });

    test("typed values count as copied until they change", async () => {
      const a = await openTab();
      await act(() => a.current.setParam(TASK, "SCOPE", "web/"));
      assert.equal(a.current.isCopiedValue(TASK, "SCOPE"), false);
      await act(() => a.current.noteValuesCopied(TASK));
      assert.equal(a.current.isCopiedValue(TASK, "SCOPE"), true);
      assert.equal((await reloadTab()).current.isCopiedValue(TASK, "SCOPE"), true);
      const b = await reloadTab();
      await act(() => b.current.setParam(TASK, "SCOPE", "web/src"));
      assert.equal(b.current.isCopiedValue(TASK, "SCOPE"), false);
    });
  });

  describe("saving", () => {
    test("the state is true while writing fails, and a retry saves everything", async (t) => {
      save({ pinned: [] });
      const a = await openTab();
      const recover = failWrites(t, (key) => key === STATE_KEY);
      const leave = () => {
        const event = new Event("beforeunload", { cancelable: true });
        fakes.window.dispatchEvent(event);
        return event.defaultPrevented;
      };
      assert.equal(leave(), false);
      await act(() => a.current.cards.setTemporaryRules("typed"));
      await act(() => a.current.togglePin(TASK));
      assert.equal(a.current.saving.state, "failed");
      assert.match(a.current.storageWarning, /Browser storage is full/);
      assert.equal(leave(), true);
      recover();
      await act(() => a.current.retrySave());
      assert.equal(a.current.saving.state, "saved");
      assert.equal(a.current.storageWarning, null);
      assert.equal(leave(), false);
      assert.equal(stored().temporaryRules, "typed");
      assert.deepEqual(stored().pinned, [TASK]);
    });

    test("earlier versions make room for the current state", async (t) => {
      const a = await openTab();
      for (const word of ["alpha", "beta"]) {
        await act(() => a.current.cards.setTemporaryRules(lines(40, word)));
        await act(() => a.current.cards.setTemporaryRules(""));
      }
      const limit = 2500;
      failWrites(t, (key, value) => {
        const others = Object.values({
          [STATE_KEY]: fakes.localStorage.getItem(STATE_KEY),
          versions: fakes.localStorage.getItem("agent_prompts_rules_versions_v1"),
          [key === STATE_KEY ? STATE_KEY : "versions"]: value,
        });
        return others.join("").length > limit;
      });
      await act(() => a.current.cards.setTemporaryRules("the current text"));
      assert.equal(a.current.saving.state, "saved");
      assert.equal(stored().temporaryRules, "the current text");
    });

    test("data that cannot be read is offered as a file, without the name of its storage key", async (t) => {
      fakes.localStorage.setItem(STATE_KEY, "{broken");
      const a = await openTab();
      assert.match(a.current.unreadable, /could not be read/);
      assert.doesNotMatch(a.current.unreadable, /agent_prompts/);
      const blobs = [];
      t.mock.method(URL, "createObjectURL", (blob) => {
        blobs.push(blob);
        return "blob:x";
      });
      t.mock.method(URL, "revokeObjectURL", () => {});
      fakes.document.createElement = () => ({ click() {} });
      t.after(() => delete fakes.document.createElement);
      a.current.exportUnreadable();
      assert.equal(await blobs[0].text(), "{broken");
    });
  });

  describe("import", () => {
    const fileOf = (content, name = "backup.json") =>
      new File([typeof content === "string" ? content : JSON.stringify(content)], name);
    const review = async (hook, file) => {
      let result;
      await act(async () => {
        result = await hook.current.reviewImport(file);
      });
      return result;
    };

    test("a file that is not a backup changes nothing and is named", async () => {
      save({ pinned: [TASK] });
      const a = await openTab();
      const before = fakes.localStorage.getItem(STATE_KEY);
      for (const content of [
        "{}",
        "[]",
        "not json",
        { name: "web", version: "1.0.0", dependencies: {} },
        { version: 2, pinned: [] },
        { version: 1, pinned: "x" },
      ]) {
        assert.equal(await review(a, fileOf(content, "package.json")), null);
        assert.equal(
          a.current.toast.message,
          '"package.json" is not a backup of this page. Nothing was changed.',
        );
      }
      assert.equal(fakes.localStorage.getItem(STATE_KEY), before);
    });

    test("it says what it replaces and is taken back in one step", async () => {
      const mine = { id: "custom-1", name: "Mine" };
      save({
        temporaryRules: RULES,
        customProfiles: [mine],
        activeProfileId: "custom-1",
        pinned: [],
      });
      const a = await openTab();
      const [profile] = a.current.customProfiles;
      const backup = { version: 1, temporaryRules: "one line", customProfiles: [], pinned: [] };
      const found = await review(a, fileOf(backup));
      assert.deepEqual(found.replaces, [
        "temporary rules (130 lines, then 1 line)",
        "own profiles (1, then 0)",
      ]);
      assert.equal(a.current.cards.temporaryRules, RULES);
      await act(() => a.current.applyImport(found));
      assert.equal(a.current.cards.temporaryRules, "one line");
      assert.equal(a.current.activeProfile.id, "universal");
      assert.equal(a.current.cards.ownRules.versions[0].text, RULES);
      await act(() => a.current.undoLastStep());
      assert.equal(a.current.cards.temporaryRules, RULES);
      assert.deepEqual(a.current.customProfiles, [profile]);
      assert.equal(a.current.activeProfile.id, "custom-1");
    });

    test("a part that the file does not have stays", async () => {
      save({ temporaryRules: RULES, pinned: [TASK] });
      const a = await openTab();
      await act(async () =>
        a.current.applyImport(await review(a, fileOf({ version: 1, pinned: [] }))),
      );
      assert.equal(stored().temporaryRules, RULES);
      assert.deepEqual(stored().pinned, []);
    });
  });

  test("the old saved data opens unchanged", async () => {
    const old = { selectedSlug: "review-code", pinned: [TASK], temporaryRules: "old" };
    save(old);
    const before = fakes.localStorage.getItem(STATE_KEY);
    const a = await openTab();
    assert.equal(a.current.selectedSlug, "review-code");
    assert.deepEqual([...a.current.pinned], [TASK]);
    assert.equal(a.current.cards.temporaryRules, "old");
    assert.equal(fakes.localStorage.getItem(STATE_KEY), before);
  });
});
