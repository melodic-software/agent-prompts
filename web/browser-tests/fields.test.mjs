import assert from "node:assert/strict";
import { describe, test } from "node:test";

import { GENERAL_SLUG } from "../src/domain/sources.ts";
import { setupBrowser } from "./browser.mjs";

const { open } = setupBrowser();

const LONG_LINE = "A rule that is long enough to need more than one line in the field. ".repeat(6);
const RULES = Array.from({ length: 12 }, (_, at) => {
  const lines = Array.from({ length: at + 3 }, () => `- ${LONG_LINE.trim()}`);
  return `## Part ${at + 1}\n\n${lines.join("\n")}\n`;
}).join("\n");

const readField = (field, start) =>
  field.evaluate((element, offset) => {
    const style = getComputedStyle(element);
    const mirror = document.createElement("div");
    for (const name of ["font", "letterSpacing", "tabSize", "overflowWrap", "wordBreak"]) {
      mirror.style[name] = style[name];
    }
    const sides = Number.parseFloat(style.paddingLeft) + Number.parseFloat(style.paddingRight);
    Object.assign(mirror.style, {
      position: "absolute",
      whiteSpace: "pre-wrap",
      width: `${element.clientWidth - sides}px`,
    });
    const heading = document.createElement("span");
    heading.style.display = "inline-block";
    heading.textContent = element.value.slice(offset, offset + 1);
    mirror.append(element.value.slice(0, offset), heading);
    document.body.append(mirror);
    const line = heading.getBoundingClientRect().top - mirror.getBoundingClientRect().top;
    mirror.remove();
    return {
      line,
      scrolled: element.scrollTop,
      caret: [element.selectionStart, element.selectionEnd],
      hasFocus: document.activeElement === element,
      copies: document.querySelectorAll(".rules-measure").length,
    };
  }, start);

describe("the field Your rules", () => {
  test("shows the line of the section that is pressed at its top, also between wrapped lines", async (t) => {
    const page = await open(t, { kind: "own-rules" });
    const field = page.getByRole("textbox", { name: "Your rules" });
    await field.fill(RULES);
    const rail = page.getByRole("navigation", { name: "Sections of your text" });
    for (const title of ["Part 9", "Part 4"]) {
      await rail.getByRole("button", { name: title, exact: true }).click();
      const start = RULES.indexOf(`## ${title}\n`);
      const { line, scrolled, ...state } = await readField(field, start);
      assert.deepEqual(state, { caret: [start, start], hasFocus: true, copies: 0 });
      assert.ok(line > 1000, `${title} is ${line} px down`);
      assert.ok(Math.abs(scrolled - line) <= 1, `${title}: ${scrolled} instead of ${line}`);
    }
  });
});

describe("the choice of rule files", { concurrency: true }, () => {
  for (const [width, least] of [
    [1440, 28],
    [375, 44],
  ]) {
    test(`gives every file the same room at ${width} px`, async (t) => {
      const page = await open(t, { kind: "prompt", slug: GENERAL_SLUG }, { width });
      await page.getByRole("heading", { name: "More settings for this prompt" }).click();
      await page.getByRole("combobox", { name: "Stage of the work" }).selectOption("custom");
      const choices = page.getByRole("group", { name: "Rule files" }).locator(".choice");
      const rooms = await choices.evaluateAll((found) =>
        found.map((choice) => {
          const { minHeight, paddingTop } = getComputedStyle(choice);
          return `${minHeight} ${paddingTop}`;
        }),
      );
      assert.ok(rooms.length > 1);
      assert.deepEqual(new Set(rooms), new Set([`${least}px 0px`]));
    });
  }
});
