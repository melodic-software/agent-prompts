import { flushSync } from "react-dom";

export const UNDO = "[data-undo]";
export const MAIN_COPY = "[data-main-copy]:enabled";
export const PAGE_TITLE = "main h1";

/** The field of a value of a prompt: the bar leads to it when the value is missing. */
export const valueFieldId = (name: string): string => `value-${name}`;

/** Gives the focus to the first of these that can be seen, so that it never falls to the body. */
export function focusFirst(...selectors: readonly string[]): void {
  for (const selector of selectors) {
    const target = Array.from(document.querySelectorAll<HTMLElement>(selector)).find((element) =>
      element.checkVisibility(),
    );
    if (target) {
      target.focus({ preventScroll: true });
      return;
    }
  }
}

/** For a press that removes its own button. */
export function changeAndFocus(change: () => void, ...selectors: readonly string[]): void {
  flushSync(change);
  focusFirst(...selectors);
}
