import { type RefObject, useCallback, useEffect, useEffectEvent, useRef, useState } from "react";

import type { CopyRequest } from "../domain/copyChoice.ts";

/** Copies what the button stands for, says what was taken and remembers it. */
export type CopyFn = (request: CopyRequest, onCopied?: () => void) => Promise<void> | void;

/** Copies a link or another plain text. */
export type CopyTextFn = (
  text: string,
  message: string,
  onCopied?: () => void,
) => Promise<void> | void;

export function prefersReducedMotion(): boolean {
  return (
    typeof window !== "undefined" &&
    typeof window.matchMedia === "function" &&
    Boolean(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
  );
}

export function scrollElementIntoView(
  el: Element | null,
  block: ScrollLogicalPosition = "start",
): void {
  if (!el || typeof el.scrollIntoView !== "function") return;
  el.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block });
}

export function scheduleFrame(callback: () => void): () => void {
  if (typeof requestAnimationFrame !== "function") {
    callback();
    return () => {};
  }
  let cancelled = false;
  const id = requestAnimationFrame(() => {
    if (!cancelled) callback();
  });
  return () => {
    cancelled = true;
    if (typeof cancelAnimationFrame === "function" && typeof id === "number") {
      cancelAnimationFrame(id);
    }
  };
}

export function scrollWindowToTop(): void {
  if (typeof window === "undefined" || typeof window.scrollTo !== "function") return;
  window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
}

export function scrollSectionTarget(sectionId: string): void {
  if (typeof document === "undefined" || typeof document.getElementById !== "function") return;
  const target = document.getElementById(sectionId);
  if (!target) return;
  const viewport = target.closest?.(".doc-viewport") as HTMLElement | null;
  if (viewport && typeof viewport.scrollTo === "function") {
    const top = Math.max(
      0,
      target.getBoundingClientRect().top -
        viewport.getBoundingClientRect().top +
        viewport.scrollTop -
        12,
    );
    viewport.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    return;
  }
  scrollElementIntoView(target, "start");
}

export function toggleInSet(prev: ReadonlySet<string>, value: string): Set<string> {
  const next = new Set(prev);
  if (next.has(value)) next.delete(value);
  else next.add(value);
  return next;
}

export function useInspectorScroll() {
  const savedYRef = useRef<number | null>(null);
  const activeRef = useRef(false);
  const onEnter = useCallback(() => {
    if (activeRef.current) return;
    savedYRef.current = typeof window === "undefined" ? 0 : (window.scrollY ?? 0);
    activeRef.current = true;
  }, []);
  const onExit = useCallback(() => {
    if (!activeRef.current) return;
    activeRef.current = false;
    const top = savedYRef.current;
    savedYRef.current = null;
    if (top === null || typeof window === "undefined" || typeof window.scrollTo !== "function") {
      return;
    }
    scheduleFrame(() => window.scrollTo({ top: Math.max(0, top), behavior: "auto" }));
  }, []);
  const reset = useCallback((active = false) => {
    activeRef.current = active;
    savedYRef.current = null;
  }, []);
  return { onEnter, onExit, reset };
}

function isFocusableElement(value: unknown): value is HTMLElement {
  return Boolean(value && typeof (value as HTMLElement).focus === "function");
}

function isVisibleConnected(el: HTMLElement): boolean {
  if ("isConnected" in el && !el.isConnected) return false;
  if ("hidden" in el && el.hidden) return false;
  return !(typeof el.closest === "function" && el.closest("[hidden]"));
}

function restoreElementFocus(
  triggerRef: RefObject<HTMLElement | null> | undefined,
  previous: HTMLElement | null,
): void {
  const candidates = [triggerRef?.current ?? null, previous];
  for (const el of candidates) {
    if (el && isFocusableElement(el) && isVisibleConnected(el)) {
      el.focus();
      return;
    }
  }
}

function isEventInsideAnchor(event: MouseEvent, anchor: HTMLElement): boolean {
  const path = typeof event.composedPath === "function" ? event.composedPath() : null;
  if (path && path.length > 0 && path.includes(anchor)) return true;
  return anchor.contains(event.target as Node);
}

export interface UsePopoverOptions {
  readonly onEscape?: (event: KeyboardEvent) => void;
  readonly triggerRef?: RefObject<HTMLElement | null>;
}

export function usePopover(
  optionsOrOnEscape?: ((event: KeyboardEvent) => void) | UsePopoverOptions,
) {
  const options: UsePopoverOptions =
    typeof optionsOrOnEscape === "function"
      ? { onEscape: optionsOrOnEscape }
      : (optionsOrOnEscape ?? {});
  const [open, setOpen] = useState(false);
  const anchorRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const handleEscape = useEffectEvent((event: KeyboardEvent) => {
    setOpen(false);
    const fallbackTrigger =
      typeof anchorRef.current?.querySelector === "function"
        ? anchorRef.current.querySelector<HTMLElement>("[aria-expanded]")
        : null;
    const target = options.triggerRef?.current ?? triggerRef.current ?? fallbackTrigger;
    if (isFocusableElement(target) && isVisibleConnected(target)) target.focus();
    options.onEscape?.(event);
  });

  useEffect(() => {
    if (!open) return;
    function onDocClick(event: MouseEvent) {
      const anchor = anchorRef.current;
      if (anchor && !isEventInsideAnchor(event, anchor)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") handleEscape(event);
    }
    document.addEventListener("click", onDocClick);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("click", onDocClick);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return { open, setOpen, anchorRef, triggerRef };
}

function captureActiveFocusable(): HTMLElement | null {
  const active = typeof document === "undefined" ? null : document.activeElement;
  return isFocusableElement(active) ? active : null;
}

function showDialogModal(dlg: HTMLDialogElement | null): void {
  if (dlg && !dlg.open) dlg.showModal();
}

function bindModalDialogEvents(
  dlg: HTMLDialogElement,
  pointerDownOnBackdropRef: RefObject<boolean>,
  onRequestClose: () => void,
  onNativeClose: () => void,
): () => void {
  pointerDownOnBackdropRef.current = false;
  function onCancel(event: Event) {
    if (event.target !== dlg) return;
    event.preventDefault();
    onRequestClose();
  }
  function onPointerDown(event: PointerEvent) {
    pointerDownOnBackdropRef.current = event.target === dlg;
  }
  function onBackdropClick(event: MouseEvent) {
    const startedOnBackdrop = pointerDownOnBackdropRef.current;
    pointerDownOnBackdropRef.current = false;
    if (startedOnBackdrop && event.target === dlg) onRequestClose();
  }
  dlg.addEventListener("cancel", onCancel);
  dlg.addEventListener("pointerdown", onPointerDown);
  dlg.addEventListener("click", onBackdropClick);
  dlg.addEventListener("close", onNativeClose);
  return () => {
    pointerDownOnBackdropRef.current = false;
    dlg.removeEventListener("cancel", onCancel);
    dlg.removeEventListener("pointerdown", onPointerDown);
    dlg.removeEventListener("click", onBackdropClick);
    dlg.removeEventListener("close", onNativeClose);
  };
}

export interface UseModalDialogOptions {
  readonly open: boolean;
  readonly onClose: () => void;
  readonly isDirty?: boolean;
  readonly triggerRef?: RefObject<HTMLElement | null>;
}

export function useModalDialog(options: UseModalDialogOptions) {
  const { open, onClose, isDirty = false, triggerRef } = options;
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const pointerDownOnBackdropRef = useRef(false);
  const [confirmingClose, setConfirmingClose] = useState(false);

  const requestClose = useCallback(() => {
    if (isDirty) {
      setConfirmingClose(true);
      return;
    }
    setConfirmingClose(false);
    onClose();
  }, [isDirty, onClose]);

  const confirmDiscard = useCallback(() => {
    setConfirmingClose(false);
    onClose();
  }, [onClose]);

  const cancelDiscard = useCallback(() => setConfirmingClose(false), []);
  const handleRequestClose = useEffectEvent(() => requestClose());
  const handleNativeClose = useEffectEvent(() => {
    if (!open) return;
    const dlg = dialogRef.current;
    if (isDirty) {
      if (dlg && !dlg.open && typeof dlg.showModal === "function") dlg.showModal();
      requestClose();
      return;
    }
    onClose();
  });
  const handleRestoreFocus = useEffectEvent(() => {
    restoreElementFocus(triggerRef, previousFocusRef.current);
    previousFocusRef.current = null;
  });

  useEffect(() => {
    if (!isDirty) setConfirmingClose(false);
  }, [isDirty]);

  useEffect(() => {
    const dlg = dialogRef.current;
    setConfirmingClose(false);
    if (open) {
      if (!wasOpenRef.current) {
        previousFocusRef.current = captureActiveFocusable();
        wasOpenRef.current = true;
      }
      showDialogModal(dlg);
      return;
    }
    if (dlg?.open) dlg.close();
    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      handleRestoreFocus();
    }
  }, [open]);

  useEffect(() => {
    const dlg = dialogRef.current;
    if (!open || !dlg) return;
    return bindModalDialogEvents(dlg, pointerDownOnBackdropRef, handleRequestClose, () =>
      handleNativeClose(),
    );
  }, [open]);

  return { dialogRef, confirmingClose, requestClose, confirmDiscard, cancelDiscard };
}

export function useCopiedKey() {
  const [copied, setCopied] = useState<{ readonly key: string } | null>(null);

  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 1500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  function markCopied(key = "copied") {
    setCopied({ key });
  }

  return { copiedKey: copied?.key ?? null, markCopied };
}

export interface DraftStore {
  readonly values: Readonly<Record<string, Readonly<Record<string, unknown>>>>;
  readonly write: (key: string, draft: Readonly<Record<string, unknown>> | null) => void;
}

/** The fields of a dialog. What was typed stays in this browser tab, also after a reload, until `clear`. */
export function useDraft<T extends object>(drafts: DraftStore, key: string, initial: T) {
  const typed = drafts.values[key] as Partial<T> | undefined;
  const fields: T = typed ? { ...initial, ...typed } : initial;
  const isDirty = JSON.stringify(fields) !== JSON.stringify(initial);
  return {
    fields,
    isDirty,
    patch: (change: Partial<T>) => drafts.write(key, { ...typed, ...change }),
    clear: () => {
      if (typed) drafts.write(key, null);
    },
  };
}
