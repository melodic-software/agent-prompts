import { memo, useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

import type { ToastStore } from "../state/useToast.ts";
import { Icon } from "./Icons.tsx";

interface ToastBarProps {
  readonly store: ToastStore;
}

// Why: everything outside an open modal dialog ignores clicks, so the message moves into it.
export const ToastBar = memo(function ToastBar({ store }: ToastBarProps) {
  const { nonce } = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  const [host, setHost] = useState<HTMLDialogElement | null>(null);

  useLayoutEffect(() => {
    if (nonce === 0) return;
    const dialogs = document.querySelectorAll<HTMLDialogElement>("dialog[open]");
    setHost([...dialogs].at(-1) ?? null);
  }, [nonce]);

  useEffect(() => {
    if (!host) return;
    const leave = () => setHost(null);
    host.addEventListener("close", leave);
    return () => host.removeEventListener("close", leave);
  }, [host]);

  const message = <ToastMessage store={store} />;
  return host ? createPortal(message, host) : message;
});

function ToastMessage({ store }: ToastBarProps) {
  const { message, visible, tone, action, nonce } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    el.addEventListener("mouseenter", store.onMouseEnter);
    el.addEventListener("mouseleave", store.onMouseLeave);
    el.addEventListener("focusin", store.onFocus);
    el.addEventListener("focusout", store.onBlur);
    return () => {
      el.removeEventListener("mouseenter", store.onMouseEnter);
      el.removeEventListener("mouseleave", store.onMouseLeave);
      el.removeEventListener("focusin", store.onFocus);
      el.removeEventListener("focusout", store.onBlur);
    };
  }, [store]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el?.isConnected || nonce === 0) return;
    if (el.matches(":popover-open")) el.hidePopover();
    if (visible) el.showPopover();
  }, [visible, nonce]);

  const isError = tone === "error";
  const classes = `toast ${visible ? "show" : ""} ${isError ? "toast-error" : ""}`.trim();

  return (
    <div ref={containerRef} className={classes} popover="manual">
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
}
