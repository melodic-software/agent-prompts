import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { buildAssembledPrompt } from "../src/domain/assemble.ts";
import { composeSessionAddendum } from "../src/domain/cards.ts";
import { EMPTY_SESSION_OVERRIDES } from "../src/domain/effectiveSettings.ts";
import { createDefaultUniversalProfile, createGeneralSessionItem } from "../src/domain/sources.ts";
import { exportBackupJson, parseBackup } from "../src/state/backup.ts";
import { loadPersistedState, savePersistedState } from "../src/state/storage.ts";
import { manifest } from "./support.mjs";

const RULES = "- Use the staging database only.";
const items = [createGeneralSessionItem(manifest), ...manifest.prompts];

function assemble(item, outputMode, addendum) {
  return buildAssembledPrompt({
    manifest,
    item,
    profile: createDefaultUniversalProfile(),
    overridesOn: false,
    sessionOverrides: { ...EMPTY_SESSION_OVERRIDES, outputMode },
    paramValues: {},
    ...(addendum === undefined ? {} : { addendum }),
  }).text;
}

describe("cards and own rules on a prompt", () => {
  for (const outputMode of ["compact", "inline", "task-only"]) {
    test(`${outputMode}: nothing on leaves the text unchanged`, () => {
      const off = composeSessionAddendum(manifest.cards, [], "  \n");
      for (const item of items) {
        assert.equal(assemble(item, outputMode, off), assemble(item, outputMode), item.slug);
      }
    });

    test(`${outputMode}: each card that is on appears once`, () => {
      for (const card of manifest.cards) {
        const text = assemble(
          items[0],
          outputMode,
          composeSessionAddendum(manifest.cards, [card.slug], ""),
        );
        assert.equal(text.split(card.content.trim()).length - 1, 1, card.slug);
      }
    });
  }

  test("the own rules are copied last, under their heading", () => {
    const [card] = manifest.cards;
    const text = assemble(
      items[0],
      "compact",
      composeSessionAddendum(manifest.cards, [card.slug], RULES),
    );
    assert.ok(text.endsWith(`${card.content.trim()}\n\n## My rules\n\n${RULES}`));
  });

  test("the own rules survive a reload, an export and an import", async (t) => {
    const store = new Map();
    let exported;
    const saved = {
      localStorage: globalThis.localStorage,
      document: globalThis.document,
    };
    t.after(() => Object.assign(globalThis, saved));
    t.mock.method(URL, "createObjectURL", (blob) => {
      exported = blob;
      return "blob:backup";
    });
    t.mock.method(URL, "revokeObjectURL", () => {});
    Object.assign(globalThis, {
      localStorage: {
        getItem: (key) => store.get(key) ?? null,
        setItem: (key, value) => store.set(key, value),
      },
      document: { createElement: () => ({ click() {} }) },
    });

    savePersistedState({ ...loadPersistedState(), temporaryRules: RULES });
    const reloaded = loadPersistedState();
    assert.equal(reloaded.temporaryRules, RULES);

    exportBackupJson(reloaded);
    assert.equal(parseBackup(await exported.text()).temporaryRules, RULES);
  });
});
