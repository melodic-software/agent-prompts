import { useEffect, useState, useSyncExternalStore } from "react";

export type ToastTone = "info" | "error";

export interface ToastAction {
  readonly label: string;
  readonly onAction: () => void;
}

export interface ToastOptions {
  readonly tone?: ToastTone;
  readonly action?: ToastAction;
  readonly durationMs?: number;
  readonly persistent?: boolean;
}

export type ShowToastFn = (message: string, options?: ToastOptions) => void;

export interface ToastSnapshot {
  readonly message: string;
  readonly visible: boolean;
  readonly tone: ToastTone;
  readonly action: ToastAction | null;
  readonly nonce: number;
}

export interface ToastBlurEvent {
  readonly currentTarget?: EventTarget | null;
  readonly relatedTarget?: EventTarget | null;
}

export interface ToastStore extends ToastSnapshot {
  readonly getSnapshot: () => ToastSnapshot;
  readonly subscribe: (listener: () => void) => () => void;
  readonly showToast: ShowToastFn;
  readonly show: ShowToastFn;
  readonly dismiss: () => void;
  readonly onMouseEnter: () => void;
  readonly onMouseLeave: () => void;
  readonly onFocus: () => void;
  readonly onBlur: (event?: ToastBlurEvent) => void;
  readonly connectVisibility: () => () => void;
}

function computeToastDuration(message: string, options?: ToastOptions): number | null {
  if (options?.persistent) return null;
  if (typeof options?.durationMs === "number") return Math.max(800, options.durationMs);
  const words = message.trim().split(/\s+/).filter(Boolean).length || 1;
  if (options?.tone === "error") {
    return Math.max(7000, Math.min(10000, words * 360 + 4000));
  }
  if (options?.action) {
    return Math.max(5500, Math.min(8000, words * 320 + 3000));
  }
  return Math.max(2200, Math.min(5200, words * 320 + 1200));
}

function isDocumentHidden(): boolean {
  return typeof document !== "undefined" && Boolean(document.hidden);
}

export function createToastStore(): ToastStore {
  let snapshot: ToastSnapshot = {
    message: "",
    visible: false,
    tone: "info",
    action: null,
    nonce: 0,
  };
  const listeners = new Set<() => void>();
  let timer: number | null = null;
  let remain = 0;
  let start = 0;
  let hovered = false;
  let focused = false;

  function emit(next: ToastSnapshot) {
    snapshot = next;
    for (const listener of listeners) listener();
  }

  function clearTimer() {
    if (timer !== null) {
      window.clearTimeout(timer);
      timer = null;
    }
  }

  function pause() {
    if (timer === null) return;
    window.clearTimeout(timer);
    timer = null;
    remain = Math.max(800, remain - (Date.now() - start));
  }

  function schedule(ms: number) {
    clearTimer();
    remain = ms;
    start = Date.now();
    timer = window.setTimeout(() => {
      timer = null;
      remain = 0;
      hovered = false;
      focused = false;
      emit({ ...snapshot, visible: false, action: null });
    }, ms);
  }

  function resumeIfIdle() {
    if (!hovered && !focused && !isDocumentHidden() && remain > 0 && timer === null) {
      schedule(remain);
    }
  }

  function dismiss() {
    clearTimer();
    remain = 0;
    hovered = false;
    focused = false;
    emit({ ...snapshot, visible: false, action: null });
  }

  const showToast: ShowToastFn = (msg, options) => {
    clearTimer();
    hovered = false;
    focused = false;
    const duration = computeToastDuration(msg, options);
    emit({
      message: msg,
      visible: true,
      tone: options?.tone ?? "info",
      action: options?.action ?? null,
      nonce: snapshot.nonce + 1,
    });
    if (duration === null) {
      remain = 0;
      return;
    }
    if (isDocumentHidden()) {
      remain = duration;
      return;
    }
    schedule(duration);
  };

  function onMouseEnter() {
    hovered = true;
    pause();
  }

  function onMouseLeave() {
    hovered = false;
    resumeIfIdle();
  }

  function onFocus() {
    focused = true;
    pause();
  }

  function onBlur(event?: ToastBlurEvent) {
    const current = event?.currentTarget as
      | { readonly contains?: (node: Node | null) => boolean }
      | null
      | undefined;
    const related = (event?.relatedTarget ?? null) as Node | null;
    if (related && current?.contains?.(related)) return;
    focused = false;
    resumeIfIdle();
  }

  function connectVisibility() {
    function onVisibility() {
      if (isDocumentHidden()) pause();
      else resumeIfIdle();
    }
    if (typeof document !== "undefined") {
      document.addEventListener("visibilitychange", onVisibility);
    }
    resumeIfIdle();
    return () => {
      if (typeof document !== "undefined") {
        document.removeEventListener("visibilitychange", onVisibility);
      }
      pause();
    };
  }

  return {
    get message() {
      return snapshot.message;
    },
    get visible() {
      return snapshot.visible;
    },
    get tone() {
      return snapshot.tone;
    },
    get action() {
      return snapshot.action;
    },
    get nonce() {
      return snapshot.nonce;
    },
    getSnapshot: () => snapshot,
    subscribe: (listener) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
    showToast,
    show: showToast,
    dismiss,
    onMouseEnter,
    onMouseLeave,
    onFocus,
    onBlur,
    connectVisibility,
  };
}

export function useToastStore(): ToastStore {
  const [store] = useState(createToastStore);
  useEffect(() => store.connectVisibility(), [store]);
  return store;
}

export function useToast() {
  const store = useToastStore();
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return {
    ...snapshot,
    showToast: store.showToast,
    show: store.showToast,
    dismiss: store.dismiss,
    onMouseEnter: store.onMouseEnter,
    onMouseLeave: store.onMouseLeave,
    onFocus: store.onFocus,
    onBlur: store.onBlur,
  };
}
