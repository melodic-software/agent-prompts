import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { catchCopies } from "./copies.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { findPrompt, manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const PREFS_KEY = "agent_prompts_prefs_v1";
const COPIES_KEY = "agent_prompts_copies_v1";
const BACKUP_KEY = "agent_prompts_backup_v1";
const [ONE, TWO, THREE] = manifest.prompts.map(({ slug }) => slug);

describe("small things kept in this browser", () => {
  const { fakes, openTab } = setupApp(manifest);
  beforeEach(() => fakes.localStorage.clear());

  const tellTabs = (key) =>
    act(() => fakes.window.dispatchEvent(Object.assign(new Event("storage"), { key })));
  const copyPrompt = (tab, slug) =>
    act(() => tab.current.copies.copy({ from: "prompt-list", slug }));
  const slugsOf = (entries) => entries.map(({ choice }) => choice.slug);

  function failWrites(t, blocked) {
    const { setItem } = fakes.localStorage;
    const recover = () => {
      fakes.localStorage.setItem = setItem;
    };
    fakes.localStorage.setItem = (key, value) => {
      if (key === blocked) throw new Error("full");
      setItem(key, value);
    };
    t.after(recover);
    return recover;
  }

  test("two tabs that change different settings keep both", async () => {
    const a = await openTab();
    const b = await openTab();
    await act(() => a.current.setThemeMode("dark"));
    await act(() => b.current.learning.setOn(false));
    const fresh = (await openTab()).current;
    assert.deepEqual([fresh.themeMode, fresh.learning.isOn], ["dark", false]);
  });

  test("a setting changed in one tab shows in the other", async () => {
    const a = await openTab();
    const b = await openTab();
    await act(() => a.current.setThemeMode("dark"));
    await tellTabs(PREFS_KEY);
    assert.equal(b.current.themeMode, "dark");
  });

  test("settings that could not be saved stay in the tab and are saved with the next one", async (t) => {
    const tab = await openTab();
    const recover = failWrites(t, PREFS_KEY);
    await act(() => tab.current.setThemeMode("dark"));
    await act(() => tab.current.setSlashOpensSearch(false));
    assert.deepEqual([tab.current.themeMode, tab.current.slashOpensSearch], ["dark", false]);
    recover();
    await act(() => tab.current.learning.setOn(false));
    const fresh = (await openTab()).current;
    assert.deepEqual(
      [fresh.themeMode, fresh.slashOpensSearch, fresh.learning.isOn],
      ["dark", false, false],
    );
  });

  test("copies that could not be saved stay, also beside those of another tab", async (t) => {
    catchCopies(t, fakes);
    const a = await openTab();
    const b = await openTab();
    const recover = failWrites(t, COPIES_KEY);
    await copyPrompt(a, ONE);
    await copyPrompt(a, TWO);
    assert.equal(a.current.copies.recent.length, 2);
    recover();
    await copyPrompt(b, THREE);
    await tellTabs(COPIES_KEY);
    assert.equal(a.current.copies.recent.length, 3);
    await copyPrompt(a, ONE);
    assert.deepEqual(
      new Set(slugsOf(JSON.parse(fakes.localStorage.getItem(COPIES_KEY)))),
      new Set([ONE, TWO, THREE]),
    );
  });

  test("removed copies stay away when the browser refuses to write, and come back", async (t) => {
    catchCopies(t, fakes);
    const tab = await openTab();
    await copyPrompt(tab, ONE);
    failWrites(t, COPIES_KEY);
    await act(() => tab.current.copies.removeRecent());
    await copyPrompt(tab, TWO);
    assert.equal(tab.current.copies.recent.length, 1);
    await act(() => tab.current.copies.restoreRecent());
    assert.equal(tab.current.copies.recent.length, 2);
  });

  test("a backup made in one tab counts in the other", async () => {
    const tab = await openTab();
    assert.equal(tab.current.lastBackup, null);
    fakes.localStorage.setItem(BACKUP_KEY, JSON.stringify({ at: 5000, fingerprint: "1:1" }));
    await tellTabs(BACKUP_KEY);
    assert.equal(tab.current.lastBackup.at, 5000);
  });
});

describe("the retired setting for Simplified Technical English", () => {
  const { fakes, openTab, reloadTab } = setupApp(manifest);
  beforeEach(() => fakes.localStorage.clear());
  const VOICE = findPrompt("apply-simplified-technical-english").verbatimMd.trim();
  const custom = { id: "custom-1", name: "Mine", body: "- Use tabs.\n", voiceSteOn: true };
  const profiles = {
    universalProfile: { voiceSteOn: true },
    customProfiles: [custom, { ...custom, id: "custom-2", voiceSteOn: false }],
  };
  const bodiesOf = ({ universalProfile, customProfiles }) =>
    [universalProfile, ...customProfiles].map(({ body }) => body);
  const EXPECTED = [VOICE, `- Use tabs.\n\n${VOICE}`, custom.body];

  test("stays as rules of each profile that had it on, once, and goes into the copy", async (t) => {
    const copied = catchCopies(t, fakes);
    fakes.localStorage.setItem(STATE_KEY, JSON.stringify(profiles));
    const tab = await openTab();
    assert.deepEqual(bodiesOf(tab.current), EXPECTED);
    await act(() => tab.current.copies.copy({ from: "prompt-list", slug: ONE }));
    assert.ok(copied[0].includes(VOICE));

    await act(() => tab.current.togglePin(ONE));
    const stored = fakes.localStorage.getItem(STATE_KEY);
    assert.doesNotMatch(stored, /voiceSteOn/);
    assert.deepEqual(bodiesOf((await reloadTab()).current), EXPECTED);
  });

  test("comes back from a backup in the same way", async () => {
    const { parseBackup } = await import("../src/state/backup.ts");
    const backup = parseBackup(JSON.stringify({ version: 1, ...profiles }));
    assert.deepEqual(bodiesOf(backup), EXPECTED);
  });
});
