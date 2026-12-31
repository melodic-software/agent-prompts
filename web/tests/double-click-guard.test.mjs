import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { setupHookHarness } from "./hook-harness.mjs";

const control = (isToggle) => {
  const element = { matches: () => isToggle, closest: () => element };
  return element;
};

describe("useDoubleClickGuard", () => {
  let useDoubleClickGuard;
  const { fakes, reloadHook } = setupHookHarness(async () => {
    ({ useDoubleClickGuard } = await import("../src/state/useDoubleClickGuard.ts"));
  });

  async function click(controls, { gap = 90, moveBy = 0, detail = 1 } = {}) {
    await reloadHook(() => useDoubleClickGuard());
    return controls.map((target, index) => {
      const event = new Event("click", { cancelable: true });
      const fields = { target, timeStamp: 1000 + index * gap, detail };
      Object.assign(event, { clientX: 10 + index * moveBy, clientY: 10 });
      for (const [name, value] of Object.entries(fields)) {
        Object.defineProperty(event, name, { value });
      }
      return fakes.document.dispatchEvent(event);
    });
  }

  test("the second half of a double click does not switch a toggle back", async () => {
    const pin = control(true);
    for (const gap of [90, 150, 250])
      assert.deepEqual(await click([pin, pin], { gap }), [true, false]);
    assert.deepEqual(await click([pin, pin], { gap: 400 }), [true, true]);
  });

  test("it does not press what appeared under the pointer", async () => {
    assert.deepEqual(await click([control(false), control(false)]), [true, false]);
    assert.deepEqual(await click([control(false), control(false)], { moveBy: 40 }), [true, true]);
  });

  test("quick clicks on one button all count, and so do clicks from the keyboard", async () => {
    const next = control(false);
    assert.deepEqual(await click([next, next, next]), [true, true, true]);
    const pin = control(true);
    assert.deepEqual(await click([pin, pin], { detail: 0 }), [true, true]);
  });
});
