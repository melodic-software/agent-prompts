import { useSyncExternalStore } from "react";

const readDay = (): string => new Date().toDateString();

function watchReturn(onReturn: () => void): () => void {
  window.addEventListener("focus", onReturn);
  document.addEventListener("visibilitychange", onReturn);
  return () => {
    window.removeEventListener("focus", onReturn);
    document.removeEventListener("visibilitychange", onReturn);
  };
}

export const useToday = (): string => useSyncExternalStore(watchReturn, readDay, readDay);
