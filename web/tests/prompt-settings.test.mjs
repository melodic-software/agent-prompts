import assert from "node:assert/strict";
import { after, beforeEach, describe, test } from "node:test";

import { catchCopies } from "./copies.mjs";
import { act, registerViteEnvHook, setupHookHarness } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const GENERAL = "__general__";
const AUDIT = "audit-dependencies";
const [LIST] = manifest.vocabularies.map((doc) => doc.slug);
const deliveryIn = (text) => /`DELIVERY_MODE`: `([^`]+)`/.exec(text)?.[1];

describe("settings of one prompt", () => {
  let viteEnvHook;
  let useAppState;
  const { fakes, renderHook, reloadHook } = setupHookHarness(async () => {
    viteEnvHook = registerViteEnvHook();
    ({ useAppState } = await import("../src/state/useAppState.ts"));
  });
  after(() => viteEnvHook.deregister());
  beforeEach(() => fakes.localStorage.clear());

  const openTab = async () => {
    const tab = await renderHook(() => useAppState(manifest));
    await act(() => tab.current.setSelectedSlug(GENERAL));
    return tab;
  };
  const promptOf = (tab, slug) => tab.current.allPrompts.find((item) => item.slug === slug);

  async function copyFromList(t, tab, slugs) {
    const copied = catchCopies(t, fakes);
    for (const slug of slugs) await act(() => tab.current.quickCopy(promptOf(tab, slug)));
    return copied;
  }

  for (const deliveryMode of ["end-to-end", "read-only", "ask-before-commit"]) {
    test(`${deliveryMode} chosen on one prompt changes no copy of another`, async (t) => {
      const others = manifest.prompts.map(({ slug }) => slug);
      const tab = await openTab();
      const before = [...(await copyFromList(t, tab, others))];
      await act(() =>
        tab.current.patchSession({
          deliveryMode,
          scope: "client/",
          harness: "codex",
          outputMode: "inline",
        }),
      );
      const now = await copyFromList(t, tab, others);
      assert.equal(now.length, others.length);
      assert.deepEqual(now, before);
    });
  }

  test("each prompt has its own settings, and the lists stay shared", async () => {
    const tab = await openTab();
    await act(() => tab.current.patchSession({ harness: "codex", vocabs: [LIST] }));
    await act(() => tab.current.setSelectedSlug(AUDIT));
    assert.equal(tab.current.sessionOverrides.harness, null);
    assert.deepEqual(tab.current.sessionOverrides.vocabs, [LIST]);
    await act(() => tab.current.patchSession({ scope: "web/" }));
    await act(() => tab.current.resetSession());
    assert.equal(tab.current.sessionOverrides.scope, null);
    await act(() => tab.current.setSelectedSlug(GENERAL));
    assert.equal(tab.current.sessionOverrides.harness, "codex");
    const reloaded = await reloadHook(() => useAppState(manifest));
    assert.equal(reloaded.current.sessionOverrides.harness, "codex");
  });

  test("the list keeps a stricter permission of the prompt's own page and never a freer one", async (t) => {
    const tab = await openTab();
    const deliveryFor = async (deliveryMode) => {
      await act(() => tab.current.patchSession({ deliveryMode }));
      return deliveryIn((await copyFromList(t, tab, [GENERAL])).at(-1));
    };
    assert.equal(await deliveryFor("end-to-end"), "ask-before-merge");
    assert.equal(await deliveryFor("ask-before-commit"), "ask-before-commit");
    assert.equal(await deliveryFor("read-only"), "read-only");

    const drain = "drain-repository-backlog";
    assert.equal(deliveryIn((await copyFromList(t, tab, [drain])).at(-1)), "end-to-end");
    await act(() => tab.current.setParam(drain, "DELIVERY_MODE", "ask-before-merge"));
    assert.equal(deliveryIn((await copyFromList(t, tab, [drain])).at(-1)), "ask-before-merge");
  });

  test("another profile ends the settings of every prompt, names them, and Undo returns them", async () => {
    fakes.localStorage.setItem(
      STATE_KEY,
      JSON.stringify({ customProfiles: [{ id: "custom-1", name: "Mine" }] }),
    );
    const tab = await openTab();
    await act(() => tab.current.patchSession({ deliveryMode: "end-to-end" }));
    await act(() => tab.current.setSelectedSlug(AUDIT));
    await act(() => tab.current.patchSession({ scope: "web/" }));
    await act(() => tab.current.selectProfile("custom-1"));
    assert.match(tab.current.toast.message, /removed: delivery mode end-to-end, scope$/);
    assert.equal(tab.current.sessionOverrides.scope, null);
    await act(() => tab.current.setSelectedSlug(GENERAL));
    assert.equal(tab.current.sessionOverrides.deliveryMode, null);
    await act(() => tab.current.undoLastStep());
    assert.equal(tab.current.sessionOverrides.deliveryMode, "end-to-end");
  });

  test("a reload ends end-to-end on every prompt", async () => {
    const tab = await openTab();
    await act(() => tab.current.patchSession({ deliveryMode: "end-to-end", harness: "codex" }));
    await act(() => tab.current.setSelectedSlug(AUDIT));
    const reloaded = await reloadHook(() => useAppState(manifest));
    await act(() => reloaded.current.setSelectedSlug(GENERAL));
    assert.equal(reloaded.current.sessionOverrides.deliveryMode, null);
    assert.equal(reloaded.current.sessionOverrides.harness, "codex");
  });
});
