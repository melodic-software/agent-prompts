import { useEffect } from "react";

const DOUBLE_CLICK_MS = 300;
const SAME_PLACE_PX = 5;
const CONTROLS = "button, a, input, select, summary, [role]";
const TOGGLES = "[aria-pressed], [role=switch], [type=checkbox]";

interface Click {
  readonly at: number;
  readonly x: number;
  readonly y: number;
  readonly control: Element | null;
}

function isUnwantedRepeat(previous: Click, next: Click): boolean {
  if (!previous.control || !next.control) return false;
  if (next.at - previous.at >= DOUBLE_CLICK_MS) return false;
  if (Math.hypot(next.x - previous.x, next.y - previous.y) > SAME_PLACE_PX) return false;
  return next.control !== previous.control || next.control.matches(TOGGLES);
}

/** Ignores the second click of a double click, but not quick clicks on one button such as Next. */
export function useDoubleClickGuard(): void {
  useEffect(() => {
    let previous: Click | null = null;
    function onClick(event: MouseEvent) {
      // Why: a click from the keyboard or from a label has no count and no place.
      if (event.detail === 0) return;
      const { target, timeStamp: at, clientX: x, clientY: y } = event;
      const control = (target as Element | null)?.closest?.(CONTROLS) ?? null;
      const next = { at, x, y, control };
      if (previous && isUnwantedRepeat(previous, next)) {
        event.preventDefault();
        event.stopPropagation();
      }
      previous = next;
    }
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);
}
