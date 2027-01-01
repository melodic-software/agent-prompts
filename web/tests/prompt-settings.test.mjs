import assert from "node:assert/strict";
import { beforeEach, describe, test } from "node:test";

import { allowedPermissions } from "../src/domain/permission.ts";
import { catchCopies } from "./copies.mjs";
import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const STATE_KEY = "agent_prompts_state_v1";
const GENERAL = "__general__";
const AUDIT = "audit-dependencies";
const [LIST] = manifest.vocabularies.map((doc) => doc.slug);
const deliveryIn = (text) => /`DELIVERY_MODE`: `([^`]+)`/.exec(text)?.[1];

describe("settings of one prompt", () => {
  const { fakes, browser, openTab, reloadTab } = setupApp(manifest);
  beforeEach(() => fakes.localStorage.clear());

  const openPrompt = (slug) => browser.press(`#/prompts/${slug === GENERAL ? "general" : slug}`);

  async function copyFromList(t, tab, slugs) {
    const copied = catchCopies(t, fakes);
    for (const slug of slugs) {
      await act(() => tab.current.copies.copy({ from: "prompt-list", slug }));
    }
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
    await act(() => tab.current.lists.setOn([LIST], true));
    await act(() => tab.current.patchSession({ harness: "codex" }));
    await openPrompt(AUDIT);
    assert.equal(tab.current.sessionOverrides.harness, null);
    assert.deepEqual(tab.current.sessionOverrides.vocabs, [LIST]);
    await act(() => tab.current.patchSession({ scope: "web/" }));
    await act(() => tab.current.resetSession());
    assert.equal(tab.current.sessionOverrides.scope, null);
    await openPrompt(GENERAL);
    assert.equal(tab.current.sessionOverrides.harness, "codex");
    const reloaded = await reloadTab();
    assert.equal(reloaded.current.sessionOverrides.harness, "codex");
  });

  test("the settings of a prompt cannot change the lists", async () => {
    const tab = await openTab();
    await act(() => tab.current.patchSession({ harness: "codex", vocabs: [LIST] }));
    assert.deepEqual(tab.current.lists.on, []);
    assert.equal(tab.current.sessionOverrides.vocabs, null);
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
    await openPrompt(AUDIT);
    await act(() => tab.current.patchSession({ scope: "web/" }));
    await act(() => tab.current.selectProfile("custom-1"));
    assert.match(tab.current.describeStatus(null).text, /cleared: Merge without asking, scope$/);
    assert.equal(tab.current.sessionOverrides.scope, null);
    await openPrompt(GENERAL);
    assert.equal(tab.current.sessionOverrides.deliveryMode, null);
    await act(() => tab.current.undoLastStep());
    assert.equal(tab.current.sessionOverrides.deliveryMode, "end-to-end");
  });

  test("a reload ends end-to-end on every prompt", async () => {
    const tab = await openTab();
    await act(() => tab.current.patchSession({ deliveryMode: "end-to-end", harness: "codex" }));
    await openPrompt(AUDIT);
    const reloaded = await reloadTab();
    await openPrompt(GENERAL);
    assert.equal(reloaded.current.sessionOverrides.deliveryMode, null);
    assert.equal(reloaded.current.sessionOverrides.harness, "codex");
  });

  for (const [state, custom, choose] of [
    ["on the page", "end-to-end", (tab, slug) => tab.current.setPermission(slug, "read-only")],
    ["in the profile", "read-only", () => {}],
  ]) {
    test(`read only, chosen ${state}, stays when any value of the prompt changes`, async () => {
      const profile = { id: "custom-1", name: "Mine", deliveryMode: custom };
      fakes.localStorage.setItem(STATE_KEY, JSON.stringify({ customProfiles: [profile] }));
      const tab = await openTab();
      await act(() => tab.current.selectProfile("custom-1"));
      for (const { slug, params } of manifest.prompts) {
        await openPrompt(slug);
        await act(() => choose(tab, slug));
        for (const { name, options } of params.filter((param) => param.name !== "DELIVERY_MODE")) {
          for (const option of options) {
            await act(() => tab.current.setParam(slug, name, option));
            const { deliveryMode } = tab.current.copies.page.effective;
            assert.equal(deliveryMode, "read-only", `${slug}: ${name} ${option}`);
          }
        }
      }
    });
  }

  test("the permission that is chosen is the one in the copy, for every prompt and from every state", async () => {
    const tab = await openTab();
    for (const item of tab.current.allPrompts) {
      const request = { from: "prompt-page", slug: item.slug };
      for (const mode of [...allowedPermissions(item), ...allowedPermissions(item).toReversed()]) {
        await act(() => tab.current.setPermission(item.slug, mode));
        const { parts } = tab.current.copies.preview(request);
        const part = parts.find(({ kind }) => kind === "permission");
        assert.equal(part.mode, mode, `${item.slug}: ${mode}`);
      }
    }
  });
});
