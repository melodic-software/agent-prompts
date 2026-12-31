import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { after, before, describe, test } from "node:test";

import {
  buildSavedProfile,
  describeSavedProfile,
  EMPTY_SESSION_OVERRIDES,
  resolveEffectiveSettings,
} from "../src/domain/effectiveSettings.ts";
import { createDefaultUniversalProfile, createProfileDefaults } from "../src/domain/sources.ts";
import { buildLocalVocabDoc, parseBackup, stripOwnTitle } from "../src/state/backup.ts";
import {
  createOptInOrgProfile,
  loadPersistedState,
  savePersistedState,
} from "../src/state/storage.ts";
import { findPrompt, manifest } from "./support.mjs";

const DELIVERY_MODES = ["ask-before-merge", "end-to-end", "ask-before-commit", "read-only"];
const INVALID_DELIVERY_MODES = ["yolo", "", null, 7, undefined];

const NEW_PROFILE = {
  id: "custom-1",
  name: "Team conventions",
  deliveryMode: "ask-before-merge",
  contextLoading: "progressive",
  defaultScope: "src/",
  harness: "auto",
  outputMode: "compact",
  wrapperOn: true,
  lifecycleStage: "auto",
  customRuleRefs: [],
  defaultVocabs: [],
  url: "https://example.com/overrides.md",
  body: "- Team bullet",
};

function resolveFor(slug, profile, paramValues = {}) {
  return resolveEffectiveSettings(findPrompt(slug), profile, EMPTY_SESSION_OVERRIDES, paramValues);
}

function reload(state) {
  savePersistedState(state);
  return loadPersistedState();
}

const importBackup = (payload) => parseBackup(JSON.stringify({ version: 1, ...payload }));

const RESTORE_PATHS = [
  ["reload", reload],
  ["backup import", importBackup],
];

describe("saved profiles", () => {
  const originals = {};

  before(() => {
    const store = new Map();
    const fakes = {
      localStorage: {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => store.set(key, value),
      },
    };
    for (const [name, value] of Object.entries(fakes)) {
      originals[name] = Object.getOwnPropertyDescriptor(globalThis, name);
      Object.defineProperty(globalThis, name, { configurable: true, value });
    }
  });

  after(() => {
    for (const [name, descriptor] of Object.entries(originals)) {
      if (descriptor) Object.defineProperty(globalThis, name, descriptor);
      else delete globalThis[name];
    }
  });

  test("saved data that cannot be read is kept under another key", () => {
    localStorage.setItem("agent_prompts_state_v1", "{broken");
    const messages = [];
    const loaded = loadPersistedState((message) => messages.push(message));
    assert.equal(loaded.activeProfileId, "universal");
    assert.equal(messages.length, 1);
    assert.equal(localStorage.getItem("agent_prompts_state_v1_unreadable"), "{broken");
  });

  for (const [label, restore] of RESTORE_PATHS) {
    test(`${label} keeps a custom profile custom and asking before merge`, () => {
      const { customProfiles } = restore({ customProfiles: [NEW_PROFILE] });
      const effective = resolveFor("drain-repository-backlog", customProfiles[0]);
      assert.equal(effective.deliveryMode, "ask-before-merge");
      assert.equal(effective.deliverySource, "profile default");
      assert.deepEqual(customProfiles, [{ ...NEW_PROFILE, builtin: false, optInDeploy: false }]);
    });

    test(`${label} repairs a custom profile stored as built-in or opt-in`, () => {
      const damaged = { ...NEW_PROFILE, builtin: true, optInDeploy: true };
      const { customProfiles } = restore({ customProfiles: [damaged] });
      assert.deepEqual(customProfiles, [{ ...NEW_PROFILE, builtin: false, optInDeploy: false }]);
    });

    test(`${label} keeps a custom profile apart from the one of the organization`, () => {
      const { customProfiles } = restore({
        customProfiles: [{ ...NEW_PROFILE, id: "deploy-org-opt-in", body: "- Mine" }],
      });
      assert.deepEqual(
        customProfiles.map(({ id, body }) => [id, body]),
        [["custom-organization", "- Mine"]],
      );
    });

    test(`${label} keeps every valid saved delivery mode`, () => {
      for (const deliveryMode of DELIVERY_MODES) {
        const restored = restore({
          universalProfile: { ...createDefaultUniversalProfile(), deliveryMode },
          customProfiles: [{ ...NEW_PROFILE, deliveryMode }],
        });
        assert.equal(restored.universalProfile.deliveryMode, deliveryMode);
        assert.equal(restored.universalProfile.builtin, true);
        assert.equal(restored.customProfiles[0].deliveryMode, deliveryMode);
      }
    });

    test(`${label} falls back to the shipped delivery mode for an invalid one`, () => {
      for (const deliveryMode of INVALID_DELIVERY_MODES) {
        const restored = restore({
          universalProfile: { ...createDefaultUniversalProfile(), deliveryMode },
          customProfiles: [{ ...NEW_PROFILE, deliveryMode }],
        });
        assert.equal(restored.universalProfile.deliveryMode, "prompt-default");
        assert.equal(restored.customProfiles[0].deliveryMode, "ask-before-merge");
      }
    });

    test(`${label} keeps the valid entries beside damaged ones`, () => {
      const slugs = [manifest.vocabularies[0].slug];
      const restored = restore({
        universalProfile: { body: null, url: null, defaultScope: null, outputMode: "loud" },
        customProfiles: [null, NEW_PROFILE, { name: "No ID" }],
        localVocabs: [null, { slug: "local-x-1", title: "X", content: "# X\n\n- term" }],
        customVocabPresets: [null, { id: "custom-x", name: "X", slugs }],
      });
      const { universalProfile } = restored;
      assert.deepEqual(universalProfile, createDefaultUniversalProfile());
      assert.deepEqual(
        [restored.customProfiles, restored.localVocabs, restored.customVocabPresets].map((list) =>
          list.map((entry) => entry.id),
        ),
        [["custom-1"], ["local-x-1"], ["custom-x"]],
      );
    });

    test(`${label} repairs or drops damaged local prompts`, () => {
      const { localPrompts } = restore({
        localPrompts: [
          { slug: "local-a-1", title: "A", promptMd: "Do it", sourceUrl: "javascript:alert(1)" },
          { title: "No slug" },
          null,
        ],
      });
      assert.equal(localPrompts.length, 1);
      const [prompt] = localPrompts;
      assert.equal(prompt.sourceUrl, "");
      assert.deepEqual([prompt.params, prompt.harnesses, prompt.isLocal], [[], {}, true]);
      assert.equal(prompt.promptMd, "Do it");
    });

    test(`${label} pins the universal profile identity and drops empty presets`, () => {
      const kept = { id: "a", name: "A", summary: "", slugs: ["typography"], domainSlug: null };
      const restored = restore({
        universalProfile: { id: "other", name: "Other", builtin: false, defaultScope: "src/" },
        customVocabPresets: [kept, { ...kept, id: "b", slugs: [] }],
      });
      assert.deepEqual(restored.universalProfile, {
        ...createDefaultUniversalProfile(),
        defaultScope: "src/",
      });
      assert.deepEqual(restored.customVocabPresets, [{ ...kept, isCustom: true }]);
    });
  }

  test("the opt-in organization profile uses the default settings", () => {
    const defaults = createProfileDefaults();
    assert.equal(defaults.deliveryMode, "ask-before-merge");
    assert.deepEqual(createOptInOrgProfile("https://example.com/o.md", " Org ", "- Rule"), {
      ...defaults,
      id: "deploy-org-opt-in",
      name: "Org (opt-in)",
      optInDeploy: true,
      url: "https://example.com/o.md",
      body: "- Rule",
    });
  });

  test("saving a scope does not save the delivery mode of the task", () => {
    const saved = buildSavedProfile(
      findPrompt("drain-repository-backlog"),
      createDefaultUniversalProfile(),
      { ...EMPTY_SESSION_OVERRIDES, scope: "src/" },
      {},
    );
    assert.equal(saved.defaultScope, "src/");
    assert.equal(saved.deliveryMode, "prompt-default");
    assert.equal(resolveFor("tighten-copywriting", saved).deliveryMode, "ask-before-merge");
  });

  test("saving does not save a delivery mode picked on the task's own card", () => {
    const saved = buildSavedProfile(
      findPrompt("drain-repository-backlog"),
      { ...NEW_PROFILE, deliveryMode: "read-only" },
      { ...EMPTY_SESSION_OVERRIDES, scope: "docs/" },
      { "drain-repository-backlog": { DELIVERY_MODE: "end-to-end" } },
    );
    assert.equal(saved.defaultScope, "docs/");
    assert.equal(saved.deliveryMode, "read-only");
  });

  test("saving keeps a delivery mode picked in the session defaults", () => {
    for (const deliveryMode of DELIVERY_MODES) {
      const saved = buildSavedProfile(
        findPrompt("drain-repository-backlog"),
        NEW_PROFILE,
        { ...EMPTY_SESSION_OVERRIDES, deliveryMode },
        {},
      );
      assert.equal(saved.deliveryMode, deliveryMode);
    }
  });

  test("a Universal delivery mode is not a session change on tasks with their own default", () => {
    for (const deliveryMode of DELIVERY_MODES) {
      const universal = { ...createDefaultUniversalProfile(), deliveryMode };
      const effective = resolveFor("drain-repository-backlog", universal);
      assert.equal(effective.isModifiedFromProfile, false, deliveryMode);
    }
  });

  test("the save message names the saved permission", () => {
    const item = findPrompt("drain-repository-backlog");
    assert.equal(
      describeSavedProfile(item, NEW_PROFILE, {}),
      "Saved to profile “Team conventions” (Ask before merge)",
    );
    assert.equal(
      describeSavedProfile(item, createDefaultUniversalProfile(), {}),
      "Saved to profile “Universal” (As the prompt says)",
    );
  });

  test("the save message says when this prompt keeps a permission of its own", () => {
    const item = findPrompt("drain-repository-backlog");
    const values = { [item.slug]: { DELIVERY_MODE: "read-only" } };
    assert.equal(
      describeSavedProfile(item, NEW_PROFILE, values),
      "Saved to profile “Team conventions” (Ask before merge); here it stays Read only",
    );
  });

  test("getOptInOrgProfileUrl accepts https:// URLs and rejects http://, javascript:, data:, and non-https schemes", async () => {
    const hook = registerHooks({
      load(url, context, nextLoad) {
        const loaded = nextLoad(url, context);
        if (!url.includes("/src/state/storage.ts")) return loaded;
        const source = String(loaded.source).replaceAll(
          "import.meta.env",
          "globalThis.__testOptInOrgEnv",
        );
        return { ...loaded, source };
      },
    });
    try {
      const { getOptInOrgProfileUrl } = await import("../src/state/storage.ts?opt-in-url-test");
      const accepted = [
        ["https://example.com/overrides.md", "https://example.com/overrides.md"],
        ["  https://example.com/org/rules.md  ", "https://example.com/org/rules.md"],
      ];
      for (const [raw, expected] of accepted) {
        globalThis.__testOptInOrgEnv = { VITE_OPT_IN_ORG_PROFILE_URL: raw };
        assert.equal(getOptInOrgProfileUrl(), expected, `Expected https URL accepted: ${raw}`);
      }

      const rejected = [
        "http://example.com/overrides.md",
        "javascript:alert(1)",
        "javascript://https://example.com/overrides.md",
        "data:text/markdown,#rules",
        "data:text/html,<script>alert(1)</script>",
        "file:///etc/passwd",
        "//example.com/overrides.md",
        "HTTPS://example.com/overrides.md",
        "   ",
        "",
        undefined,
      ];
      for (const raw of rejected) {
        globalThis.__testOptInOrgEnv = { VITE_OPT_IN_ORG_PROFILE_URL: raw };
        assert.equal(
          getOptInOrgProfileUrl(),
          "",
          `Expected non-https URL rejected: ${String(raw)}`,
        );
      }
    } finally {
      delete globalThis.__testOptInOrgEnv;
      hook.deregister();
    }
  });
});

test("saving is offered only when it would change the profile", () => {
  const item = findPrompt("drain-repository-backlog");
  const profile = createDefaultUniversalProfile();
  const canSave = (overrides, paramValues = {}) =>
    resolveEffectiveSettings(
      item,
      profile,
      { ...EMPTY_SESSION_OVERRIDES, ...overrides },
      paramValues,
    ).canSaveToProfile;
  assert.equal(canSave({ deliveryMode: "ask-before-merge" }), true);
  assert.equal(canSave({ refPin: "sha" }), false);
  assert.equal(canSave({}, { [item.slug]: { DELIVERY_MODE: "read-only" } }), false);
  assert.equal(canSave({ deliveryMode: "read-only" }), true);
});

test("a renamed local vocabulary gets its new title as heading", () => {
  const payload = { existingSlug: "local-a-1", cluster: "Custom", summary: "", body: "- term" };
  const doc = buildLocalVocabDoc({ ...payload, title: "Old" });
  const renamed = buildLocalVocabDoc({ ...payload, title: "New", body: stripOwnTitle(doc) });
  assert.match(renamed.content, /^# New\n\n- term$/);
});
