import { useApp } from "../frame/AppContext.tsx";
import { useMediaQuery } from "../frame/useMediaQuery.ts";

/** True when the sections of a text have room beside it. Otherwise the side list holds them. */
export function useSectionsBeside(): boolean {
  const { textPanel, copies } = useApp();
  const isWide = useMediaQuery("(width >= 1180px)");
  return isWide && !textPanel.isOpen && copies.failedText === null;
}
