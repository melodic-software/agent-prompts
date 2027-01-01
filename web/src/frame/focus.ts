import { flushSync } from "react-dom";

export const UNDO = "[data-undo]";
export const MAIN_COPY = "[data-main-copy]:enabled";
export const PAGE_TITLE = "main h1";

export const valueFieldId = (name: string): string => `value-${name}`;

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

export function changeAndFocus(change: () => void, ...selectors: readonly string[]): void {
  flushSync(change);
  focusFirst(...selectors);
}
