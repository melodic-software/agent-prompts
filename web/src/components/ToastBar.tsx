import { memo, useEffect, useRef, useSyncExternalStore } from "react";

import type { ToastStore } from "../state/useToast.ts";
import { Icon } from "./Icons.tsx";

interface ToastBarProps {
  readonly store: ToastStore;
}

export const ToastBar = memo(function ToastBar({ store }: ToastBarProps) {
  const { message, visible, tone, action, nonce } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    function onBlur(event: FocusEvent) {
      store.onBlur(event);
    }
    el.addEventListener("mouseenter", store.onMouseEnter);
    el.addEventListener("mouseleave", store.onMouseLeave);
    el.addEventListener("focusin", store.onFocus);
    el.addEventListener("focusout", onBlur);
    return () => {
      el.removeEventListener("mouseenter", store.onMouseEnter);
      el.removeEventListener("mouseleave", store.onMouseLeave);
      el.removeEventListener("focusin", store.onFocus);
      el.removeEventListener("focusout", onBlur);
    };
  }, [store]);

  const isError = tone === "error";
  const classes = `toast ${visible ? "show" : ""} ${isError ? "toast-error" : ""}`.trim();

  return (
    <div ref={containerRef} className={classes}>
      <span
        role="status"
        aria-live="polite"
        aria-atomic="true"
        className={visible && !isError ? undefined : "sr-only"}
      >
        {visible && !isError ? <span key={nonce}>{message}</span> : null}
      </span>
      <span
        role="alert"
        aria-live="assertive"
        aria-atomic="true"
        className={visible && isError ? undefined : "sr-only"}
      >
        {visible && isError ? <span key={nonce}>{message}</span> : null}
      </span>
      {visible ? (
        <span className="toast-actions">
          {action ? (
            <button
              type="button"
              className="toast-undo"
              onClick={() => {
                action.onAction();
                store.dismiss();
              }}
            >
              {action.label}
            </button>
          ) : null}
          <button
            type="button"
            className="toast-dismiss"
            aria-label="Dismiss notification"
            title="Dismiss notification"
            onClick={store.dismiss}
          >
            <Icon name="close" small />
          </button>
        </span>
      ) : null}
    </div>
  );
});
