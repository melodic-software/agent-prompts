import type { AppRoute } from "../domain/addresses.ts";
import { focusFirst, PAGE_TITLE, valueFieldId } from "../frame/focus.ts";
import type { Place } from "./navigation.ts";

const isTouch = (): boolean => window.matchMedia?.("(pointer: coarse)").matches === true;

const findByData = (name: string, value: string): HTMLElement | null =>
  document.querySelector(`[data-${name}="${CSS.escape(value)}"]`);

function findNamedPlace(route: AppRoute): HTMLElement | null {
  if ("section" in route && route.section) return document.getElementById(route.section);
  if (route.kind === "cards" && route.card) return findByData("card", route.card);
  if ("stage" in route && route.stage !== null && route.stage !== undefined) {
    return findByData("stage", String(route.stage));
  }
  return null;
}

/** Scrolls to where the page was left or to the place that the address names, and gives the focus to it. */
export function showPlace(
  route: AppRoute,
  { cause, scroll, isSearchHit }: Place,
  valuesToFill: readonly string[],
): void {
  const named = findNamedPlace(route);
  if (scroll !== null) window.scrollTo({ top: scroll, behavior: "instant" });
  else if (named) {
    const block = route.kind === "cards" && route.card ? "center" : "start";
    named.scrollIntoView({ behavior: "instant", block });
  } else window.scrollTo({ top: 0, behavior: "instant" });
  if (cause === "load") return;

  const fields = isSearchHit ? valuesToFill : [];
  const field = fields.map((name) => document.getElementById(valueFieldId(name))).find(Boolean);
  const isSection = "section" in route && scroll === null;
  const target = isSection ? (named?.querySelector<HTMLElement>("input") ?? named) : field;
  if (target && !isTouch()) target.focus({ preventScroll: true });
  else focusFirst(PAGE_TITLE);
}
