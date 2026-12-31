import { useSyncExternalStore } from "react";

export const NARROW = "(width < 860px)";

export function useMediaQuery(query: string): boolean {
  const isMatched = () => window.matchMedia(query).matches;
  return useSyncExternalStore(
    (listener) => {
      const list = window.matchMedia(query);
      list.addEventListener("change", listener);
      return () => list.removeEventListener("change", listener);
    },
    isMatched,
    isMatched,
  );
}
