import { useEffect, useState } from "react";

const BELOW_HEADER = 120;

/** The last of these places in the text that was scrolled past. */
export function useSectionInView(ids: readonly string[]): string {
  const [inView, setInView] = useState("");
  const key = ids.join(" ");
  useEffect(() => {
    const sections = key.split(" ").filter(Boolean);
    const look = () => {
      const passed = sections.filter((id) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top !== undefined && top < BELOW_HEADER;
      });
      setInView(passed.at(-1) ?? "");
    };
    look();
    window.addEventListener("scroll", look, { passive: true });
    return () => window.removeEventListener("scroll", look);
  }, [key]);
  return inView;
}
