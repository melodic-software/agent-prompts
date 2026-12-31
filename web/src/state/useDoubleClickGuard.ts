import { useEffect } from "react";

const DOUBLE_CLICK_MS = 300;
const SAME_PLACE_PX = 5;
const PRESSABLE = "button, a, input, select, summary, label, [role]";
const TOGGLES = "[aria-pressed], [role=switch], [type=checkbox]";

interface Click {
  readonly at: number;
  readonly x: number;
  readonly y: number;
  readonly control: Element | null;
  readonly isOnLabel: boolean;
}

function findControl(target: EventTarget | null): Pick<Click, "control" | "isOnLabel"> {
  const pressed = (target as Element | null)?.closest?.(PRESSABLE) ?? null;
  const isOnLabel = pressed?.tagName === "LABEL";
  return { control: isOnLabel ? (pressed as HTMLLabelElement).control : pressed, isOnLabel };
}

const isSoonAfter = (previous: Click, next: Click): boolean =>
  next.at - previous.at < DOUBLE_CLICK_MS;

const isPassedOnByLabel = (previous: Click, next: Click): boolean =>
  previous.isOnLabel &&
  !next.isOnLabel &&
  next.control !== null &&
  next.control === previous.control &&
  isSoonAfter(previous, next);

function isUnwantedRepeat(previous: Click, next: Click): boolean {
  if (!previous.control || !next.control) return false;
  if (!isSoonAfter(previous, next)) return false;
  if (Math.hypot(next.x - previous.x, next.y - previous.y) > SAME_PLACE_PX) return false;
  return next.control !== previous.control || next.control.matches(TOGGLES);
}

export function useDoubleClickGuard(): void {
  useEffect(() => {
    let previous: Click | null = null;
    function onClick(event: MouseEvent) {
      if (event.detail === 0) return;
      const { target, timeStamp: at, clientX: x, clientY: y } = event;
      const next = { at, x, y, ...findControl(target) };
      if (previous && isPassedOnByLabel(previous, next)) return;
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
