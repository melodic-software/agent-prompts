import { useEffect, useState } from "react";

import { useApp } from "./AppContext.tsx";

const BELOW_HEADER = 80;

const isAtEnd = (): boolean =>
  window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 1;

function findInView(ids: readonly string[], named: string): string {
  const places = ids.flatMap((id) => {
    const top = document.getElementById(id)?.getBoundingClientRect().top;
    return top === undefined ? [] : [{ id, top }];
  });
  const lastAbove = (line: number) => places.findLast(({ top }) => top < line)?.id ?? "";
  if (!isAtEnd()) return lastAbove(BELOW_HEADER);
  const { innerHeight, scrollY } = window;
  const isInSight = places.some(({ id, top }) => id === named && top >= 0 && top < innerHeight);
  if (isInSight) return named;
  return lastAbove(scrollY > 0 ? innerHeight : BELOW_HEADER);
}

export function useSectionInView(ids: readonly string[]): string {
  const { route } = useApp();
  const named = ("section" in route && route.section) || "";
  const [inView, setInView] = useState("");
  const key = ids.join(" ");
  useEffect(() => {
    const sections = key.split(" ").filter(Boolean);
    const look = () => setInView(findInView(sections, named));
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, [key, named]);
  return inView;
}
