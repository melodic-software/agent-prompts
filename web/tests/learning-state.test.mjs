import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { LEARNING } from "../src/config.ts";
import { chooseSubject } from "../src/domain/learning.ts";
import { act, setupApp } from "./hook-harness.mjs";
import { findVocab, manifest } from "./support.mjs";

const list = findVocab("composition");
const subject = chooseSubject(list);
const COPY = { kind: "lists", slugs: [list.slug], format: "terms" };
const [first, second] = LEARNING.services;
const hostOf = ({ ask }) => new URL(ask).host;

describe("the setting for search links", () => {
  const { fakes, openTab } = setupApp(manifest);
  beforeEach(() => fakes.localStorage.clear());

  const copied = (tab) => tab.current.copies.preview(COPY).text;
  const savedPrefs = () => JSON.parse(fakes.localStorage.getItem("agent_prompts_prefs_v1"));

  test("they are on until a person switches them off, for the page and for the agent", async () => {
    const tab = await openTab();
    assert.ok(tab.current.learning.questionsFor(subject).length > 3);
    assert.ok(copied(tab).includes(hostOf(first)));

    await act(() => tab.current.learning.setOn(false));
    const later = await openTab();
    for (const { current } of [tab, later]) {
      assert.equal(current.learning.isOn, false);
      assert.deepEqual(current.learning.questionsFor(subject), []);
    }
    assert.ok(!copied(tab).includes(hostOf(first)) && !copied(later).includes(hostOf(first)));
  });

  test("another service takes the questions and goes into the text for the agent", async () => {
    const tab = await openTab();
    await act(() => tab.current.learning.setService(second.id));
    const { learning } = (await openTab()).current;
    const [question] = learning.questionsFor(subject);
    assert.equal(new URL(learning.offer(question, subject).href).host, hostOf(second));
    assert.ok(copied(tab).includes(hostOf(second)) && !copied(tab).includes(hostOf(first)));
  });

  test("a saved service that is gone gives the default one, and other settings pin none", async () => {
    fakes.localStorage.setItem(
      "agent_prompts_prefs_v1",
      JSON.stringify({ learningService: "gone", themeMode: "dark" }),
    );
    assert.equal((await openTab()).current.learning.service.id, LEARNING.defaultService);

    fakes.localStorage.clear();
    const tab = await openTab();
    await act(() => tab.current.setThemeMode("dark"));
    assert.equal(savedPrefs().learningService, "");
  });
});
