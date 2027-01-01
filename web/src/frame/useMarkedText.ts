import { type RefObject, useEffect } from "react";

import type { CopyStatus } from "../state/useCopies.ts";

export function useMarkedText(ref: RefObject<HTMLElement | null>, status: CopyStatus | null): void {
  useEffect(() => {
    const element = ref.current;
    if (status?.state !== "failed" || !element) return;
    element.focus();
    window.getSelection()?.selectAllChildren(element);
  }, [ref, status]);
}
