import { useMemo, useRef } from "react";

import { ScrollArea } from "../controls/ScrollArea.tsx";
import { countWords } from "../domain/copyParts.ts";
import { Icon } from "../look/Icon.tsx";
import type { CopyStatus } from "../state/useCopies.ts";
import { useMarkedText } from "./useMarkedText.ts";

interface TextPanelProps {
  readonly text: string;
  readonly note: string | null;
  readonly status: CopyStatus | null;
  readonly onClose: () => void;
}

interface Block {
  readonly at: number;
  readonly text: string;
  readonly isHeading: boolean;
}

function toBlocks(text: string): readonly Block[] {
  let at = 0;
  return text.split(/^(#.*\n?)/m).flatMap((part) => {
    const block = { at, text: part, isHeading: part.startsWith("#") };
    at += part.length;
    return part ? [block] : [];
  });
}

export function TextPanel({ text, note, status, onClose }: TextPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const blocks = useMemo(() => toBlocks(text), [text]);
  useMarkedText(ref, status);
  return (
    <aside
      className="text-panel"
      aria-label="Text that Copy takes"
      onKeyDown={(event) => {
        if (event.key !== "Escape") return;
        event.stopPropagation();
        onClose();
      }}
    >
      <header>
        <Icon name="text" />
        <h2>
          Text that Copy takes <small>{countWords(text).toLocaleString("en")} words</small>
        </h2>
        <button type="button" className="icon-button" aria-label="Close the text" onClick={onClose}>
          <Icon name="close" />
        </button>
        {note === null ? null : <p>{note}</p>}
      </header>
      <ScrollArea ref={ref}>
        <pre>
          {blocks.map(({ at, text: part, isHeading }) =>
            isHeading ? <strong key={at}>{part}</strong> : <span key={at}>{part}</span>,
          )}
        </pre>
      </ScrollArea>
    </aside>
  );
}
