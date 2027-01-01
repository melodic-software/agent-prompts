import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";

import { LEARNING } from "../src/config.ts";
import { chooseSubject, findService, questionsFor } from "../src/domain/learning.ts";
import { createDefaultUniversalProfile, createNewProfile } from "../src/domain/sources.ts";
import { act } from "./hook-harness.mjs";
import { setupLiveParts } from "./live-part.mjs";
import { makeLocalVocab, manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const OLD = "- Tell me first what you will do.\n- Give each agent its own worktree.";
const NEW = "- Write the tests first.\n- Never push to the main branch.";
const OWN = { existingSlug: null, title: "Mine", summary: "", body: "- one" };
const KEEP_NEW = "Keep only the new one";

const { fakes, open, close } = setupLiveParts();
beforeEach(() => fakes.localStorage.clear());
afterEach(close);

const saveState = (state) => fakes.localStorage.setItem(STATE_KEY, JSON.stringify(state));
const openSettings = (change) => open("windows/SettingsWindow.tsx", "SettingsWindow", { change });

describe("the note about a text pasted behind the old one", () => {
  async function paste() {
    const page = await open("reading/YourRulesPage.tsx", "YourRulesPage", { hash: "#/rules/own" });
    await page.type("Your rules", OLD);
    await page.type("Your rules", `${OLD}\n${NEW}`);
    assert.ok(page.names("button").includes(KEEP_NEW));
    return page;
  }

  test("keeps the new text", async () => {
    const page = await paste();
    await page.press(KEEP_NEW);
    assert.equal(page.app.cards.temporaryRules, NEW);
    assert.ok(!page.names("button").includes(KEEP_NEW));
  });

  test("goes away when an earlier text comes back", async () => {
    const page = await paste();
    await page.change(({ cards }) => cards.ownRules.restore({ text: OLD }));
    assert.ok(!page.names("button").includes(KEEP_NEW));
  });

  test("goes away when another tab changes the rules", async (t) => {
    const page = await paste();
    t.mock.timers.enable({ apis: ["Date"], now: Date.now() + 60_000 });
    const stored = JSON.parse(fakes.localStorage.getItem(STATE_KEY));
    fakes.localStorage.setItem(
      STATE_KEY,
      JSON.stringify({ ...stored, temporaryRules: `${OLD}\n- From the other tab.` }),
    );
    const news = Object.assign(new Event("storage"), { key: STATE_KEY });
    await act(() => fakes.window.dispatchEvent(news));
    assert.match(page.app.cards.temporaryRules, /other tab/);
    assert.ok(!page.names("button").includes(KEEP_NEW));
  });
});

test("earlier texts kept at the same moment are separate rows", async (t) => {
  const said = t.mock.method(console, "error", () => {});
  const versions = [OLD, NEW].map((text) => ({ text, replacedAt: 5000, settled: true }));
  const page = await open("reading/EarlierTexts.tsx", "EarlierTexts", {
    change: (app) => ({
      ...app,
      cards: { ...app.cards, ownRules: { ...app.cards.ownRules, versions } },
    }),
  });
  assert.equal(page.names("li").length, 2);
  assert.equal(said.mock.callCount(), 0);
});

test("the parts of a long question are separate rows when sections share a title", async (t) => {
  const said = t.mock.method(console, "error", () => {});
  const section = (word) =>
    `## Same\n\n${Array.from({ length: 300 }, (_, at) => `- ${word} number ${at}`).join("\n")}`;
  const content = ["# Long", section("first"), section("second"), section("first")].join("\n\n");
  const doc = makeLocalVocab({ title: "Long", content });
  const subject = chooseSubject(doc);
  const service = findService(LEARNING, LEARNING.defaultService);
  const [question] = questionsFor(LEARNING, service, subject);
  const learner = { doc, mayShareOwn: true, agree() {} };
  const props = { menuId: "menu", name: "Long", learner, subject, questions: [question] };
  const page = await open("learn/LearnMenu.tsx", "LearnMenu", { props });
  const parts = page.names("a").filter((name) => name.startsWith("Same"));
  assert.ok(parts.length > 2);
  assert.ok(new Set(parts).size < parts.length);
  assert.equal(said.mock.callCount(), 0);
});

test("a message that comes twice is spoken twice", async () => {
  const words = "There is nothing to copy here";
  const page = await open("Layout.tsx", "Layout");
  const spoken = async () => {
    await page.change(({ say }) => say(words));
    return [page.nodes("p", words), page.nodes("span", words)].map((nodes) => nodes.at(-1));
  };
  const [region, first] = await spoken();
  const [sameRegion, second] = await spoken();
  assert.ok(region && first && second);
  assert.equal(sameRegion, region);
  assert.notEqual(second, first);
});

describe("profiles in Settings", () => {
  test("two new profiles in one visit are two profiles", async (t) => {
    t.mock.timers.enable({ apis: ["Date"], now: 5000 });
    const page = await openSettings();
    for (const name of ["One", "Two"]) {
      t.mock.timers.tick(1000);
      await page.press("New profile");
      await page.change(({ drafts }) => drafts.write("profile:new", { name }));
      await page.press("Save and use");
    }
    const { customProfiles, activeProfile } = page.app;
    assert.deepEqual(
      customProfiles.map(({ name }) => name),
      ["One", "Two"],
    );
    assert.equal(activeProfile.name, "Two");
  });

  test("the profile of the organization is switched on and off", async () => {
    const organization = { ...createDefaultUniversalProfile(), id: "org", name: "Acme" };
    const profile = { ...organization, builtin: false, optInDeploy: true };
    let toggled = 0;
    const withOrganization = (orgOptInEnabled) => (app) => ({
      ...app,
      optInOrgProfile: profile,
      orgOptInEnabled,
      allProfiles: orgOptInEnabled ? [...app.allProfiles, profile] : app.allProfiles,
      toggleOrgOptIn: () => {
        toggled += 1;
      },
    });
    const off = await openSettings(withOrganization(false));
    await off.press("Use");
    assert.equal(toggled, 1);
    await close();

    const on = await openSettings(withOrganization(true));
    assert.ok(on.names("button").includes("Use Acme"));
    await on.press("Turn off Acme");
    assert.equal(toggled, 2);
  });
});

describe("the form of a profile", () => {
  async function openForm() {
    saveState({ customProfiles: [{ id: "custom-1", name: "Mine" }] });
    const page = await openSettings();
    await page.press("Edit Mine");
    await page.change(({ drafts }) => drafts.write("profile:custom-1", { body: "- Typed" }));
    return page;
  }

  test("Duplicate takes what the form shows", async () => {
    const page = await openForm();
    await page.press("Duplicate");
    assert.deepEqual(
      page.app.customProfiles.map(({ name, body }) => [name, body]),
      [
        ["Mine", ""],
        ["Mine (copy)", "- Typed"],
      ],
    );
    assert.deepEqual(page.app.drafts.values, {});
  });

  test("stays open with the typed text when another tab deletes the profile", async () => {
    const page = await openForm();
    saveState({ customProfiles: [] });
    await act(() =>
      fakes.window.dispatchEvent(Object.assign(new Event("storage"), { key: STATE_KEY })),
    );
    assert.deepEqual(page.app.customProfiles, []);
    await page.press("Save and use");
    assert.deepEqual(
      page.app.customProfiles.map(({ id, name, body }) => [id, name, body]),
      [["custom-1", "Mine", "- Typed"]],
    );
  });

  test("is not offered under your rules for the profile of the organization", async () => {
    const activeProfile = {
      ...createDefaultUniversalProfile(),
      id: "deploy-org-opt-in",
      name: "Acme",
      body: "- Theirs",
      builtin: false,
      optInDeploy: true,
    };
    const page = await open("reading/YourRulesPage.tsx", "YourRulesPage", {
      hash: "#/rules/own",
      change: (app) => ({ ...app, activeProfile }),
    });
    assert.ok(page.names("p").some((words) => words.includes("Acme adds 1 line")));
    assert.ok(!page.names("button").includes("Edit them"));
  });
});

describe("the draft of a profile", () => {
  const SAVED = {
    id: "custom-1",
    name: "Mine",
    body: "- Saved",
    defaultScope: "docs/",
    url: "https://example.test/rules.md",
  };
  const [LIST_A, LIST_B] = manifest.vocabularies.map(({ slug }) => slug);
  const BODY = "Rules only for this profile";
  const isMarked = (page) => page.names("button").includes("Discard");
  const draftsOf = (page) => page.app.drafts.values;

  async function openMine({ saved = {}, ...options } = {}) {
    if (!options.isReload) saveState({ customProfiles: [{ ...SAVED, ...saved }] });
    const page = await open("windows/SettingsWindow.tsx", "SettingsWindow", options);
    await page.press("Edit Mine");
    return page;
  }

  async function reopen(page) {
    await page.press("Back to settings");
    await page.press("Edit Mine");
  }

  async function reload(options) {
    await close();
    return openMine({ ...options, isReload: true });
  }

  for (const [label, before, typed] of [
    ["Name", "Mine", "Other"],
    [BODY, "- Saved", "- Typed"],
    ["Scope", "docs/", ""],
    ["Address of more rules", SAVED.url, ""],
    ["Form of the text", "compact", "inline"],
    ["Operating rules", "on", "off"],
  ]) {
    test(`ends when "${label}" is back at its saved value`, async () => {
      const page = await openMine();
      await page.type(label, typed);
      await reopen(page);
      assert.ok(isMarked(page));
      await page.type(label, before);
      assert.ok(!isMarked(page));
      assert.deepEqual(draftsOf(page), {});
    });

    test(`holds a change of "${label}", also after a reload`, async () => {
      await (await openMine()).type(label, typed);
      const page = await reload();
      assert.ok(isMarked(page));
      assert.equal(page.valueOf(label), typed);
    });
  }

  test("keeps the other changes when one field is back at its saved value", async () => {
    const page = await openMine();
    await page.type("Name", "Other");
    await page.type(BODY, "- Typed");
    await page.type("Name", "Mine");
    assert.deepEqual(draftsOf(page), { "profile:custom-1": { body: "- Typed" } });
  });

  test("does not bring an old value back after the profile changes elsewhere", async () => {
    const page = await openMine();
    await page.type(BODY, "- Typed");
    await page.type(BODY, "- Saved");
    saveState({ customProfiles: [{ ...SAVED, body: "- Newer" }] });
    await act(() =>
      fakes.window.dispatchEvent(Object.assign(new Event("storage"), { key: STATE_KEY })),
    );
    await reopen(page);
    assert.equal(page.valueOf(BODY), "- Newer");
    assert.ok(!isMarked(page));
  });

  test("leaves out white space around the name, as Save does, and keeps it in the field", async () => {
    const page = await openMine();
    await page.type("Name", "Mine ");
    assert.equal(page.valueOf("Name"), "Mine ");
    await reopen(page);
    assert.ok(!isMarked(page));
    await page.type("Name", "Mine too");
    assert.ok(isMarked(await reload()));
  });

  for (const [label, typed, field] of [
    [BODY, "- Saved\n", "body"],
    ["Scope", "docs/ ", "defaultScope"],
    ["Address of more rules", `${SAVED.url} `, "url"],
  ]) {
    test(`holds white space at the end of "${label}", as Save does`, async () => {
      const page = await openMine();
      await page.type(label, typed);
      await reopen(page);
      assert.ok(isMarked(page));
      await page.press("Save");
      assert.equal(page.app.customProfiles[0][field], typed);
      assert.deepEqual(draftsOf(page), {});
    });
  }

  test("takes lists as the same only with the same entries in the same order", async () => {
    const page = await openMine({ saved: { defaultVocabs: [LIST_A, LIST_B] } });
    const take = async (slugs) => {
      await page.change(({ lists }) => lists.setOn(lists.on, false));
      for (const slug of slugs) await page.change(({ lists }) => lists.setOn([slug], true));
      await page.press(`Take the ${slugs.length} ${slugs.length === 1 ? "list" : "lists"} on now`);
      await reopen(page);
    };
    await take([LIST_B, LIST_A]);
    assert.ok(isMarked(page));
    await take([LIST_A]);
    assert.ok(isMarked(page));
    await take([LIST_A, LIST_B]);
    assert.ok(!isMarked(page));
    assert.deepEqual(draftsOf(page), {});
  });

  test("takes an empty list and a missing one as the same", async () => {
    const withoutLists = ({ defaultVocabs: _missing, ...profile }) => profile;
    const page = await openMine({
      change: (app) => ({ ...app, allProfiles: app.allProfiles.map(withoutLists) }),
    });
    await page.change(({ lists }) => lists.setOn([LIST_A], true));
    await page.press("Take the 1 list on now");
    await reopen(page);
    assert.ok(isMarked(page));
    await page.press("None");
    assert.ok(!isMarked(page));
    assert.deepEqual(draftsOf(page), {});
  });
});

describe("rules in the Universal profile from an older save", () => {
  const RULES = "Rules only for this profile";
  const openUniversal = async () => {
    const page = await openSettings();
    await page.press("Edit Universal");
    return page;
  };

  test("are named under your rules, with the way to them", async () => {
    saveState({ universalProfile: { body: "- a\n- b" } });
    const page = await open("reading/YourRulesPage.tsx", "YourRulesPage", { hash: "#/rules/own" });
    assert.ok(page.names("p").some((words) => words.includes("Universal adds 2 lines")));
    await page.press("Edit them");
    assert.deepEqual(page.app.window, { kind: "settings", profileId: "universal" });
  });

  test("have a field until they are cleared and saved", async () => {
    saveState({ universalProfile: { body: "- a\n- b" } });
    const page = await openUniversal();
    assert.ok(page.names("label").includes(RULES));
    await page.change(({ drafts }) => drafts.write("profile:universal", { body: "" }));
    assert.ok(page.names("label").includes(RULES));
    assert.equal(page.app.activeProfile.body, "- a\n- b");
    await page.press("Save");
    assert.equal(page.app.activeProfile.body, "");
    await page.press("Edit Universal");
    assert.ok(!page.names("label").includes(RULES));
  });

  test("have no field while there are none", async () => {
    assert.ok(!(await openUniversal()).names("label").includes(RULES));
  });
});

describe("the review before a restore", () => {
  const universal = createDefaultUniversalProfile();
  async function reviewAll(contents) {
    const page = await open("windows/BackupSection.tsx", "BackupSection");
    const text = JSON.stringify({ version: 1, ...contents });
    await page.chooseFile(new File([text], "backup.json"));
    return page.rows().slice(1);
  }
  const rowOf = (rows, wanted) => rows.find(([name]) => name === wanted);
  const review = async (contents) => rowOf(await reviewAll(contents), "Universal profile");
  const CASES = [
    ["nothing about it", {}, "stays"],
    ["the same settings", { universalProfile: universal }, "As the prompt says"],
    [
      "another permission",
      { universalProfile: { ...universal, deliveryMode: "end-to-end" } },
      "Merge without asking",
    ],
    [
      "rules and an address",
      { universalProfile: { ...universal, body: "- a\n- b", url: "https://x.test/r.md" } },
      "As the prompt says, 2 lines of rules, more rules from https://x.test/r.md",
    ],
    [
      "another scope",
      { universalProfile: { ...universal, defaultScope: "src/" } },
      "As the prompt says, other settings",
    ],
  ];
  for (const [what, contents, after] of CASES) {
    test(`shows the Universal profile for a file with ${what}`, async () => {
      assert.deepEqual(await review({ pinned: [], ...contents }), [
        "Universal profile",
        "As the prompt says",
        after,
      ]);
    });
  }

  const CUSTOM = { id: "custom-1", name: "Mine", body: "- a\n- b" };

  test("shows each profile that changes, is new or goes away", async () => {
    saveState({ customProfiles: [CUSTOM, { id: "custom-2", name: "Old" }] });
    const rows = await reviewAll({
      customProfiles: [
        { ...CUSTOM, deliveryMode: "end-to-end", body: "- a\n- evil", url: "https://x.test/r.md" },
        { id: "custom-3", name: "New", defaultScope: "src/" },
      ],
    });
    assert.deepEqual(rowOf(rows, "Profiles"), ["Profiles", "2", "2, 2 new or changed"]);
    assert.deepEqual(rowOf(rows, "Profile “Mine”"), [
      "Profile “Mine”",
      "Ask before merge, 2 lines of rules",
      "Merge without asking, 2 lines of other rules, more rules from https://x.test/r.md",
    ]);
    assert.deepEqual(rowOf(rows, "Profile “Old”"), [
      "Profile “Old”",
      "Ask before merge",
      "removed",
    ]);
    assert.deepEqual(rowOf(rows, "Profile “New”"), [
      "Profile “New”",
      "none",
      "Ask before merge, other settings",
    ]);
  });

  test("says when a text of the same length is another one", async () => {
    saveState({ temporaryRules: "- a", pinned: ["review-code"] });
    const rows = await reviewAll({ temporaryRules: "- b", pinned: ["audit-dependencies"] });
    assert.deepEqual(rowOf(rows, "Your rules"), ["Your rules", "1 line", "1 line, other text"]);
    assert.deepEqual(rowOf(rows, "Pins"), ["Pins", "1", "1, 1 new or changed"]);
  });

  test("shows no change for a file with what is here", async () => {
    const page = await open("windows/BackupSection.tsx", "BackupSection");
    await page.change((app) => {
      app.saveProfile(createNewProfile());
      app.saveLocalPrompt({ ...OWN, category: "Own", slot: "Task", from: null });
      const list = app.vocab.saveLocalVocab({ ...OWN, cluster: "Custom" });
      app.vocab.saveCustomPreset("Pack", [list]);
    });
    const text = JSON.stringify({ version: 1, ...page.app.savedParts });
    await page.chooseFile(new File([text], "backup.json"));
    const rows = page.rows().slice(1);
    assert.equal(rows.length, 7);
    for (const [name, now, after] of rows) assert.equal(after, now, name);
  });
});
