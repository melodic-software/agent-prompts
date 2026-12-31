import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { setupHookHarness } from "./hook-harness.mjs";

const pressable = (isToggle, more = {}) => {
  const element = { matches: () => isToggle, closest: () => element, ...more };
  return element;
};
const control = (isToggle) => pressable(isToggle);
const labelOf = (field) => pressable(false, { tagName: "LABEL", control: field });

describe("useDoubleClickGuard", () => {
  let useDoubleClickGuard;
  const { fakes, reloadHook } = setupHookHarness(async () => {
    ({ useDoubleClickGuard } = await import("../src/state/useDoubleClickGuard.ts"));
  });

  function send(target, timeStamp, detail, x = 10) {
    const event = new Event("click", { cancelable: true });
    Object.assign(event, { clientX: x, clientY: 10 });
    for (const [name, value] of Object.entries({ target, timeStamp, detail })) {
      Object.defineProperty(event, name, { value });
    }
    return fakes.document.dispatchEvent(event);
  }

  async function click(controls, { gap = 90, moveBy = 0, detail = 1 } = {}) {
    await reloadHook(() => useDoubleClickGuard());
    return controls.map((target, index) =>
      send(target, 1000 + index * gap, detail, 10 + index * moveBy),
    );
  }

  async function clickLabel(times, passedOnDetail) {
    await reloadHook(() => useDoubleClickGuard());
    const field = control(true);
    const label = labelOf(field);
    let isOn = false;
    for (const at of times) {
      const isPassedOn = send(label, at, 1) && send(field, at, passedOnDetail);
      if (isPassedOn) isOn = !isOn;
    }
    return { isOn, pressField: (at) => send(field, at, 1) };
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

  for (const detail of [0, 1]) {
    test(`a double click on the label of a switch switches it once (detail ${detail})`, async () => {
      assert.equal((await clickLabel([1000], detail)).isOn, true);
      assert.equal((await clickLabel([1000, 1090], detail)).isOn, true);
      assert.equal((await clickLabel([1000, 1400], detail)).isOn, false);
    });

    test(`a click on its label does not open the switch to a double click (detail ${detail})`, async () => {
      const { pressField } = await clickLabel([1000], detail);
      assert.deepEqual([pressField(5000), pressField(5090)], [true, false]);
    });
  }

  test("quick clicks on the label of a field that is no toggle all count", async () => {
    const label = labelOf(control(false));
    assert.deepEqual(await click([label, label]), [true, true]);
  });
});
