import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { act, setupApp } from "./hook-harness.mjs";
import { manifest } from "./support.mjs";

const flow = manifest.vocabFlows.find(({ modifiers }) => modifiers.length > 0);
const [{ id }] = flow.modifiers;

describe("Start over", () => {
  const { openTab } = setupApp(manifest);

  test("clears the lists added to a flow and says so, and offers nothing without any", async () => {
    const tab = await openTab();
    const toggle = () => act(() => tab.current.flowAddons.toggle(flow.id, id));
    assert.equal(tab.current.canStartOver, false);
    await toggle();
    assert.equal(tab.current.canStartOver, true);
    await act(() => tab.current.startOver());
    assert.deepEqual(tab.current.flowAddons.of(flow.id), []);
    assert.equal(
      tab.current.describeStatus(null).text,
      "Started over: the lists added to flows cleared",
    );
    await toggle();
    await toggle();
    assert.equal(tab.current.canStartOver, false);
  });

  test("names them beside the other things that it clears", async () => {
    const tab = await openTab();
    await act(() => tab.current.flowAddons.toggle(flow.id, id));
    await act(() => tab.current.cards.toggleSelect(manifest.cards[0].slug));
    await act(() => tab.current.startOver());
    assert.equal(
      tab.current.describeStatus(null).text,
      "Started over: 1 card and the lists added to flows cleared",
    );
  });
});
