import { useLayoutEffect, useRef } from "react";

import { Icon } from "../controls/Icons.tsx";
import type { CopyRequest } from "../domain/copyChoice.ts";
import { type App, useApp } from "./AppContext.tsx";
import { changeAndFocus, focusFirst, MAIN_COPY, PAGE_TITLE } from "./focus.ts";

interface BarStatusProps {
  readonly request: CopyRequest | null;
}

export function StatusWords({ request }: BarStatusProps) {
  const { text, tone } = useApp().describeStatus(request);
  return (
    <span className="bar-message" data-tone={tone} title={text}>
      {tone === "ok" ? <Icon name="check" /> : null}
      {text}
    </span>
  );
}

/** The step that can be taken back. It stays behind the message of a later copy, with its own words. */
export function UndoButton({ isShort = false }: { readonly isShort?: boolean }) {
  const { undoOffer } = useApp();
  return undoOffer ? <Undo offer={undoOffer} isShort={isShort} /> : null;
}

interface UndoProps {
  readonly offer: NonNullable<App["undoOffer"]>;
  readonly isShort: boolean;
}

function Undo({ offer: { label, isNewest }, isShort }: UndoProps) {
  const { undoLastStep, dismissUndo } = useApp();
  const ref = useRef<HTMLSpanElement>(null);
  useLayoutEffect(() => {
    const buttons = ref.current;
    // Why: the undo key takes the step back too, and then the focused button goes away.
    return () => {
      if (buttons?.contains(document.activeElement)) focusFirst(MAIN_COPY, PAGE_TITLE);
    };
  }, []);
  return (
    <span className="bar-undo" ref={ref}>
      <button
        type="button"
        className="text-button"
        data-undo=""
        title={label}
        aria-label={isNewest ? undefined : `Undo: ${label}`}
        onClick={() => changeAndFocus(undoLastStep, MAIN_COPY, PAGE_TITLE)}
      >
        {isNewest || isShort ? "Undo" : `Undo: ${label}`}
      </button>
      <button
        type="button"
        className="icon-button"
        aria-label="Dismiss Undo"
        title="Dismiss"
        onClick={() => changeAndFocus(dismissUndo, MAIN_COPY, PAGE_TITLE)}
      >
        <Icon name="close" />
      </button>
    </span>
  );
}

/** The second line of the bar: the newest message and what can be done about it. */
export function BarStatus({ request }: BarStatusProps) {
  const { copies, describeStatus, openWindow } = useApp();
  const { canCopyAgain } = describeStatus(request);
  return (
    <div className="bar-status">
      <StatusWords request={request} />
      <UndoButton />
      {canCopyAgain ? (
        <button type="button" className="text-button" onClick={() => copies.takeAgain()}>
          Copy again
        </button>
      ) : null}
      {copies.recent.length > 1 ? (
        <button
          type="button"
          className="text-button"
          onClick={() => openWindow({ kind: "search", query: "" })}
        >
          Earlier copies
        </button>
      ) : null}
    </div>
  );
}
