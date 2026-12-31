import { useLayoutEffect, useRef } from "react";

import { showCurrent } from "../frame/SideList.tsx";
import { useSectionInView } from "../frame/useSectionInView.ts";
import { type Heading, idsOf, type Section } from "./outline.ts";

interface SectionRailProps {
  readonly sections: readonly Section[];
  readonly toHref: (id: string) => string;
}

/** The sections beside a text. Only the one that is being read shows what is inside it. */
export function SectionRail({ sections, toHref }: SectionRailProps) {
  const ref = useRef<HTMLElement>(null);
  const inView = useSectionInView(idsOf(sections));
  useLayoutEffect(() => {
    if (inView) showCurrent(ref.current);
  }, [inView]);
  const link = ({ id, title }: Heading) => (
    <a href={toHref(id)} aria-current={id === inView ? "location" : undefined}>
      {title}
    </a>
  );
  return (
    <nav ref={ref} className="reading-rail" aria-label="On this page">
      <h2>On this page</h2>
      <ul>
        {sections.map((section) => (
          <li key={section.id}>
            {link(section)}
            {section.inside.length > 0 && idsOf([section]).includes(inView) ? (
              <ul>
                {section.inside.map((heading) => (
                  <li key={heading.id}>{link(heading)}</li>
                ))}
              </ul>
            ) : null}
          </li>
        ))}
      </ul>
    </nav>
  );
}
