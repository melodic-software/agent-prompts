import type { RefObject } from "react";

import { rulesSectionsOf } from "./outline.ts";

interface RulesRailProps {
  readonly text: string;
  readonly field: RefObject<HTMLTextAreaElement | null>;
}

function depthOf(field: HTMLTextAreaElement, start: number): number {
  const copy = field.cloneNode() as HTMLTextAreaElement;
  copy.className = "rules-measure";
  copy.style.width = `${field.clientWidth}px`;
  field.after(copy);
  copy.placeholder = "";
  copy.value = "";
  const empty = copy.scrollHeight;
  copy.value = field.value.slice(0, start);
  const depth = copy.scrollHeight - empty;
  copy.remove();
  return depth;
}

function jump(field: HTMLTextAreaElement | null, start: number): void {
  if (!field) return;
  field.focus({ preventScroll: true });
  field.setSelectionRange(start, start);
  field.scrollTop = depthOf(field, start);
}

/** The sections of the person's own text beside the field. */
export function RulesRail({ text, field }: RulesRailProps) {
  const sections = rulesSectionsOf(text);
  return (
    <nav className="reading-rail" aria-label="Sections of your text">
      <h2>Sections of your text</h2>
      {sections.length > 0 ? (
        <ul>
          {sections.map(({ start, title }) => (
            <li key={start}>
              <button type="button" onClick={() => jump(field.current, start)}>
                {title}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p>A line that begins with # shows up here.</p>
      )}
    </nav>
  );
}
