import { useEffect, useEffectEvent, useRef, useState, useSyncExternalStore } from "react";

import type { ToastOptions } from "./useToast.ts";
import { createWorkStore, type WorkStore } from "./workStore.ts";

type ShowMessage = (message: string, options?: ToastOptions) => void;

export function useWork() {
  const [store] = useState(createWorkStore);
  useEffect(() => store.connect(), [store]);
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot);
  return { store, ...snapshot };
}

/** An action for a message that follows a change: a copy, for example, does not end the offer to undo. */
export function lastUndoAction(store: WorkStore): ToastOptions | undefined {
  return store.getSnapshot().undoOffer
    ? { action: { label: "Undo last change", onAction: store.undo } }
    : undefined;
}

/** Says each step that Undo can take back, each failed save and the end of end-to-end. */
export function useWorkMessages(
  { store, undoOffer, saving, unreadable }: ReturnType<typeof useWork>,
  showToast: ShowMessage,
): void {
  const announcedStepRef = useRef(undoOffer?.id ?? 0);
  const saveError = saving.state === "failed" ? saving.error : "";
  const say = useEffectEvent((message: string, options?: ToastOptions) => {
    if (message) showToast(message, options);
  });

  useEffect(() => say(saveError || unreadable, { tone: "error" }), [saveError, unreadable]);

  useEffect(() => {
    if (!store.endedEndToEnd) return;
    say("The reload ended end-to-end for this session. The delivery mode is back to its default.");
  }, [store]);

  const stepId = undoOffer?.id ?? 0;
  const stepLabel = undoOffer?.label ?? "";
  useEffect(() => {
    if (stepId === 0 || stepId === announcedStepRef.current) return;
    announcedStepRef.current = stepId;
    say(stepLabel, { action: { label: "Undo", onAction: store.undo } });
  }, [stepId, stepLabel, store]);
}
