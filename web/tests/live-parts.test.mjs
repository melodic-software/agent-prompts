import assert from "node:assert/strict";
import { afterEach, beforeEach, describe, test } from "node:test";

import { createDefaultUniversalProfile } from "../src/domain/sources.ts";
import { act } from "./hook-harness.mjs";
import { setupLiveParts } from "./live-part.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const OLD = "- Tell me first what you will do.\n- Give each agent its own worktree.";
const NEW = "- Write the tests first.\n- Never push to the main branch.";
const KEEP_NEW = "Keep only the new one";

const { fakes, open, close } = setupLiveParts();
beforeEach(() => fakes.localStorage.clear());
afterEach(close);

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

describe("the review before a restore", () => {
  const universal = createDefaultUniversalProfile();
  async function review(contents) {
    const page = await open("windows/BackupSection.tsx", "BackupSection");
    const text = JSON.stringify({ version: 1, ...contents });
    await page.chooseFile(new File([text], "backup.json"));
    return page.rows().find(([name]) => name === "Universal profile");
  }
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
});
