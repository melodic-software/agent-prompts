import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { catchCopies } from "./copies.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const UNDO_KEY = "agent_prompts_undo_v1";
const [FIRST] = manifest.vocabularies.map((doc) => doc.slug);
const [CARD_A, CARD_B] = manifest.cards.map((card) => card.slug);
const TASK = "drain-repository-backlog";
const lines = (count, word = "rule") =>
  Array.from({ length: count }, (_, index) => `- ${word} ${index + 1} says something`).join("\n");
const RULES = lines(130);

describe("keeping work", () => {
  const { fakes, openTab, reloadTab } = setupApp(manifest);
  beforeEach(() => fakes.localStorage.clear());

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

  function limitTab(t, isBlocked) {
    const { setItem } = fakes.sessionStorage;
    fakes.sessionStorage.setItem = (key, value) => {
      if (isBlocked(key, value)) throw new Error("full");
      setItem(key, value);
    };
    t.after(() => {
      fakes.sessionStorage.setItem = setItem;
    });
  }

  function asksBeforeLeaving() {
    const event = new Event("beforeunload", { cancelable: true });
    fakes.window.dispatchEvent(event);
    return event.defaultPrevented;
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
      await act(() => b.current.cards.toggleSelect(CARD_B));
      await act(() => {
        a.current.cards.setTemporaryRules("from A");
        a.current.cards.toggleSelect(CARD_A);
        a.current.selectProfile("custom-1");
      });
      await tellTabs();
      assert.equal(b.current.cards.temporaryRules, "from A");
      assert.deepEqual(b.current.cards.selectedSlugs, [CARD_B]);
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
      assert.match(
        b.current.describeStatus(null).text,
        /“Mine” was deleted\. This tab uses “Universal” now/,
      );
    });

    for (const [key, saveIn, removeIn] of [
      [
        "localVocabs",
        ({ vocab }, input) => vocab.saveLocalVocab({ cluster: "Custom", ...input }),
        ({ vocab }, slug) => vocab.deleteLocalVocab(slug),
      ],
      [
        "localPrompts",
        ({ saveLocalPrompt }, input) =>
          saveLocalPrompt({ category: "Own", slot: "Task", from: null, ...input }),
        ({ deleteLocalPrompt }, slug) => deleteLocalPrompt(slug),
      ],
    ]) {
      test(`an edit is saved after another tab deleted the text (${key})`, async () => {
        const input = { existingSlug: null, title: "Mine", summary: "", body: "- first" };
        const a = await openTab();
        let slug;
        await act(() => {
          slug = saveIn(a.current, input);
        });
        const b = await openTab();
        await act(() => removeIn(a.current, slug));
        await tellTabs();
        assert.deepEqual(stored()[key], []);
        await act(() => saveIn(b.current, { ...input, existingSlug: slug, body: "- edited" }));
        assert.deepEqual(
          stored()[key].map((item) => item.slug),
          [slug],
        );
        assert.match(JSON.stringify(stored()[key]), /- edited/);
        await act(() => saveIn(b.current, { ...input, existingSlug: slug, body: "- again" }));
        assert.equal(stored()[key].length, 1);
        assert.match(JSON.stringify(stored()[key]), /- again/);
      });
    }

    test("an older build that writes its whole state does not take the own rules away", async (t) => {
      t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
      const a = await openTab();
      await act(() => a.current.cards.setTemporaryRules(RULES));
      save({ ...stored(), temporaryRules: "" });
      t.mock.timers.tick(1000);
      await tellTabs();
      assert.equal(a.current.cards.temporaryRules, "");
      const { loss, restore } = a.current.cards.ownRules;
      await act(() => restore(loss));
      assert.equal(stored().temporaryRules, RULES);
    });
  });

  describe("own rules", () => {
    for (const [name, lose] of [
      ["cleared", (app) => app.cards.setTemporaryRules("")],
      ["pasted over", (app) => app.cards.setTemporaryRules("one line")],
    ]) {
      test(`rules that were ${name} come back after another change, a copy and a reload`, async (t) => {
        const copied = catchCopies(t, fakes);
        save({ temporaryRules: RULES });
        const a = await openTab();
        await act(() => lose(a.current));
        await act(() => a.current.togglePin(TASK));
        await act(() => a.current.copies.copyText("text", "Copied"));
        assert.deepEqual(copied, ["text"]);
        const b = await reloadTab();
        const { loss, restore } = b.current.cards.ownRules;
        assert.equal(b.current.notice, "rules-loss");
        assert.equal(loss.lines, 130);
        await act(() => restore(loss));
        assert.equal(b.current.cards.temporaryRules, RULES);
        assert.equal(b.current.notice, null);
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
      assert.equal(a.current.undoOffer.label, "Removed most of your rules (6 lines before)");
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

    test("they can stay out of this tab and stay saved", async (t) => {
      const copied = catchCopies(t, fakes);
      const copyFrom = async (tab) => {
        await act(() => tab.current.copies.copy({ from: "prompt-list", slug: TASK }));
        return copied.at(-1);
      };
      save({ temporaryRules: RULES });
      const a = await openTab();
      assert.match(await copyFrom(a), /rule 130/);
      await act(() => a.current.cards.ownRules.setIncluded(false));
      assert.doesNotMatch(await copyFrom(a), /rule 130/);
      assert.equal(a.current.undoOffer.label, "Switched off your rules");
      assert.doesNotMatch(await copyFrom(await reloadTab()), /rule 130/);
      assert.equal(stored().temporaryRules, RULES);
      assert.match(await copyFrom(await openTab()), /rule 130/);
    });
  });

  describe("undo", () => {
    test("cleared cards come back, also after a copy and a reload", async (t) => {
      catchCopies(t, fakes);
      save({ temporaryRules: "my rules" });
      const a = await openTab();
      await act(() => a.current.cards.toggleSelect(CARD_A));
      await act(() => a.current.cards.toggleSelect(CARD_B));
      await act(() => a.current.startOver());
      await act(() => a.current.copies.copyText("text", "Copied"));
      const label = "Started over: 2 cards cleared";
      assert.equal(a.current.undoOffer.label, label);
      const b = await reloadTab();
      assert.equal(b.current.undoOffer.label, label);
      await act(() => b.current.undoLastStep());
      assert.deepEqual(b.current.cards.selectedSlugs, [CARD_A, CARD_B]);
      assert.equal(b.current.cards.temporaryRules, "my rules");
      assert.equal(b.current.undoOffer, null);
    });

    test("it takes back its own step and leaves later changes alone", async () => {
      save({ pinned: [TASK], temporaryRules: "rules" });
      const a = await openTab();
      const prompt = { title: "Mine", category: "C", slot: "Task", summary: "s", body: "b" };
      await act(() => a.current.saveLocalPrompt({ existingSlug: null, from: null, ...prompt }));
      const [{ slug }] = stored().localPrompts;
      await act(() => a.current.togglePin(slug));
      await act(() => a.current.deleteLocalPrompt(slug));
      const b = await openTab();
      await act(() => b.current.togglePin("review-code"));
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
        a.current.lists.setOn([FIRST], false);
        a.current.lists.setTicks(FIRST, []);
        a.current.startOver();
        a.current.resetSession();
        a.current.selectProfile("universal");
      });
      assert.equal(a.current.undoOffer, null);
    });

    test("it works when the browser cannot keep the steps", async (t) => {
      save({ pinned: [] });
      const a = await openTab();
      limitTab(t, () => true);
      await act(() => a.current.togglePin(TASK));
      assert.equal(a.current.undoOffer.label.startsWith("Pinned"), true);
      await act(() => a.current.undoLastStep());
      assert.deepEqual([...a.current.pinned], []);
    });

    test("old steps make room for the choices of the tab", async (t) => {
      const sizes = new Map();
      const a = await openTab();
      limitTab(t, (key, value) => {
        const others = [...sizes].filter(([name]) => name !== key).map(([, size]) => size);
        const total = others.reduce((sum, size) => sum + size, value.length);
        if (total > 4000) return true;
        sizes.set(key, value.length);
        return false;
      });
      for (const count of [40, 41]) {
        await act(() => a.current.cards.ownRules.restore({ text: lines(count) }));
      }
      await act(() => a.current.drafts.write("prompt:new", { text: lines(60) }));
      const b = await reloadTab();
      assert.equal(b.current.drafts.values["prompt:new"]?.text, lines(60));
    });

    test("dismissing ends the offer and not the history", async () => {
      const a = await openTab();
      await act(() => a.current.cards.toggleSelect(CARD_A));
      await act(() => a.current.startOver());
      assert.match(a.current.describeStatus(null).text, /^Started over/);
      await act(() => a.current.dismissUndo());
      assert.equal(a.current.describeStatus(null).text, "");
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
        a.current.lists.setOn([FIRST], true);
        a.current.lists.setTicks(FIRST, ["x:0"]);
        a.current.flowAddons.toggle("web-application", "visual-craft");
        a.current.textPanel.setOpen(true);
        a.current.setParam(TASK, "SCOPE", "web/");
        a.current.patchSession({ harness: "codex", deliveryMode: "read-only" });
        a.current.drafts.write("prompt:new", { title: "Half" });
      });
      const read = ({ current }) => ({
        cards: current.cards.selectedSlugs,
        lists: current.lists.on,
        ticked: current.lists.ticks,
        addons: current.flowAddons.of("web-application"),
        panel: current.textPanel.isOpen,
        values: current.paramValues,
        settings: current.sessionOverrides,
        drafts: current.drafts.values,
      });
      const expected = read(a);
      assert.deepEqual(expected.addons, ["visual-craft"]);
      assert.equal(expected.panel, true);
      const reloaded = await reloadTab();
      assert.deepEqual(read(reloaded), expected);
      assert.equal(reloaded.current.sessionOverrides.deliveryMode, "read-only");
      const fresh = read(await openTab());
      assert.deepEqual([fresh.cards, fresh.lists, fresh.values], [[], [], {}]);
      assert.deepEqual([fresh.ticked, fresh.drafts, fresh.addons], [{}, {}, []]);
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
      assert.match(late.current.describeStatus(null).text, /^After the reload: .* again$/);
      assert.equal(late.current.paramValues["review-code"]?.DELIVERY_MODE, undefined);
    });

    test("steps of Undo that cannot be read are left out, and the others still work", async () => {
      const a = await openTab();
      await act(() => a.current.cards.toggleSelect(CARD_A));
      const { steps } = JSON.parse(fakes.sessionStorage.getItem(UNDO_KEY));
      const [step] = steps;
      const broken = [
        null,
        "step",
        { ...step, id: "1" },
        { ...step, label: 5 },
        { ...step, before: null },
        { ...step, after: undefined },
      ];
      const odd = { promptSettings: [], paramValues: { [TASK]: null }, cardSlugs: 5, other: 1 };
      const kept = [...broken, { ...step, before: odd, after: odd }, step];
      fakes.sessionStorage.setItem(UNDO_KEY, JSON.stringify({ steps: kept, offered: true }));
      const b = await reloadTab();
      assert.deepEqual(b.current.cards.selectedSlugs, [CARD_A]);
      await act(() => b.current.undoLastStep());
      assert.deepEqual(b.current.cards.selectedSlugs, []);
      await act(() => b.current.undoLastStep());
      assert.deepEqual(b.current.cards.selectedSlugs, []);
      const left = JSON.parse(fakes.sessionStorage.getItem(UNDO_KEY)).steps;
      assert.deepEqual(left, []);
    });

    test("another profile says which settings it ends; the same one ends nothing", async () => {
      save({ customProfiles: [{ id: "custom-1", name: "Mine" }] });
      const a = await openTab();
      await act(() => a.current.patchSession({ deliveryMode: "read-only", scope: "web/" }));
      await act(() => a.current.selectProfile("universal"));
      assert.equal(a.current.sessionOverrides.deliveryMode, "read-only");
      await act(() => a.current.selectProfile("custom-1"));
      assert.match(a.current.describeStatus(null).text, /^Profile “Mine” is in use; cleared: /);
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
      const copied = catchCopies(t, fakes);
      const a = await openTab();
      await act(() => a.current.setParam(TASK, "SCOPE", "private-client-scope"));
      await act(() => a.current.copies.copy({ from: "prompt-list", slug: TASK }));
      assert.equal(copied.length, 1);
      assert.doesNotMatch(copied[0], /private-client-scope/);
    });

    test("typed values count as copied until they change", async (t) => {
      catchCopies(t, fakes);
      const a = await openTab();
      await act(() => a.current.setParam(TASK, "SCOPE", "web/"));
      assert.equal(a.current.isCopiedValue(TASK, "SCOPE"), false);
      await act(() => a.current.copies.copy({ from: "prompt-page", slug: TASK }));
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
      assert.equal(asksBeforeLeaving(), false);
      await act(() => a.current.cards.setTemporaryRules("typed"));
      await act(() => a.current.togglePin(TASK));
      assert.equal(a.current.saving.state, "failed");
      assert.match(a.current.saving.error, /full/);
      assert.equal(a.current.notice, "not-saved");
      assert.equal(asksBeforeLeaving(), true);
      recover();
      await act(() => a.current.retrySave());
      assert.equal(a.current.saving.state, "saved");
      assert.equal(a.current.notice, null);
      assert.equal(asksBeforeLeaving(), false);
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
      assert.equal(a.current.cards.ownRules.versions.length, 2);
    });

    test("a change that is taken back leaves nothing unsaved", async (t) => {
      save({ pinned: [] });
      const a = await openTab();
      failWrites(t, (key) => key === STATE_KEY);
      await act(() => a.current.togglePin(TASK));
      assert.equal(a.current.notice, "not-saved");
      await act(() => a.current.undoLastStep());
      assert.equal(a.current.saving.state, "saved");
      assert.equal(a.current.notice, null);
      assert.equal(asksBeforeLeaving(), false);
    });

    test("what the tab cannot keep is told, until it is kept or taken back", async (t) => {
      let isFull = true;
      limitTab(t, () => isFull);
      const a = await openTab();
      assert.deepEqual([a.current.notice, asksBeforeLeaving()], [null, false]);
      await act(() => a.current.setParam(TASK, "SCOPE", "web/"));
      assert.deepEqual([a.current.notice, asksBeforeLeaving()], ["not-saved", true]);
      assert.equal(a.current.saving.state, "saved", "the rules themselves are saved");
      isFull = false;
      await act(() => a.current.retrySave());
      assert.deepEqual([a.current.notice, asksBeforeLeaving()], [null, false]);
      assert.equal((await reloadTab()).current.paramValues[TASK].SCOPE, "web/");

      const b = await openTab();
      isFull = true;
      await act(() => b.current.cards.toggleSelect(CARD_A));
      assert.equal(b.current.notice, "not-saved");
      await act(() => b.current.undoLastStep());
      assert.deepEqual([b.current.notice, asksBeforeLeaving()], [null, false]);
    });

    test("a retry keeps what another tab saved in the meantime", async (t) => {
      save({ pinned: [] });
      const a = await openTab();
      const recover = failWrites(t, (key) => key === STATE_KEY);
      await act(() => a.current.togglePin(TASK));
      recover();
      save({ pinned: [], temporaryRules: "from the other tab" });
      await act(() => a.current.retrySave());
      assert.equal(stored().temporaryRules, "from the other tab");
      assert.deepEqual(stored().pinned, [TASK]);
    });

    test("an earlier text that could not be saved stays in the tab", async (t) => {
      t.mock.timers.enable({ apis: ["setTimeout", "Date"], now: 1_000_000 });
      const key = "agent_prompts_rules_versions_v1";
      save({ temporaryRules: RULES });
      const a = await openTab();
      failWrites(t, (blocked) => blocked === key);
      await act(() => a.current.cards.setTemporaryRules(""));
      await act(() => a.current.cards.ownRules.keepCurrent());
      await act(() => a.current.cards.ownRules.keepCurrent());
      t.mock.timers.tick(1000);
      await tellTabs(key);
      assert.deepEqual(
        a.current.cards.ownRules.versions.map(({ text }) => text),
        [RULES],
      );
    });

    test("data that cannot be read is offered as a file, without the name of its storage key", async (t) => {
      fakes.localStorage.setItem(STATE_KEY, "{broken");
      const a = await openTab();
      assert.equal(a.current.notice, "unreadable");
      const blobs = [];
      t.mock.method(URL, "createObjectURL", (blob) => {
        blobs.push(blob);
        return "blob:x";
      });
      t.mock.method(URL, "revokeObjectURL", () => {});
      fakes.document.createElement = () => ({ click() {} });
      t.after(() => delete fakes.document.createElement);
      await act(() => a.current.exportUnreadable());
      assert.equal(await blobs[0].text(), "{broken");
      assert.equal(a.current.notice, null);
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

    test("a file that is not a backup is refused and changes nothing", async () => {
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
      }
      assert.equal(fakes.localStorage.getItem(STATE_KEY), before);
    });

    test("it changes nothing before it is applied, and is taken back in one step", async () => {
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
      assert.equal(found.fileName, "backup.json");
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
    const old = { selectedSlug: "audit-dependencies", pinned: [TASK], temporaryRules: "old" };
    save(old);
    const before = fakes.localStorage.getItem(STATE_KEY);
    const a = await openTab("#/cards");
    assert.equal(a.current.selectedItem.slug, "audit-dependencies");
    assert.deepEqual([...a.current.pinned], [TASK]);
    assert.equal(a.current.cards.temporaryRules, "old");
    assert.equal(fakes.localStorage.getItem(STATE_KEY), before);
  });
});
