import { useCallback, useEffect, useRef, useState } from "react";

import type { Session } from "./useWork.ts";

type MessageTone = "plain" | "warn" | "danger";

export interface Message {
  readonly id: number;
  readonly text: string;
  readonly tone: MessageTone;
  readonly isQuiet: boolean;
  readonly stepId: number | null;
}

export type SayFn = (text: string, tone?: MessageTone) => void;

export function useMessages() {
  const [message, setMessage] = useState<Message | null>(null);
  const show = useCallback((next: Omit<Message, "id">) => {
    setMessage((before) => ({ ...next, id: (before?.id ?? Date.now()) + 1 }));
  }, []);
  const say = useCallback<SayFn>(
    (text, tone = "plain") => show({ text, tone, isQuiet: false, stepId: null }),
    [show],
  );
  const clear = useCallback(() => setMessage(null), []);
  return { message, show, say, clear };
}

export function useStepMessages(
  { undoOffer }: Pick<Session, "undoOffer">,
  show: ReturnType<typeof useMessages>["show"],
): void {
  const saidRef = useRef(undoOffer?.id ?? 0);
  useEffect(() => {
    if (!undoOffer || undoOffer.id === saidRef.current) return;
    const { id, label, isQuiet } = undoOffer;
    saidRef.current = id;
    show({ text: label, tone: "plain", isQuiet, stepId: id });
  }, [undoOffer, show]);
}
