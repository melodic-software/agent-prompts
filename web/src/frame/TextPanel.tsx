import { useEffect, useMemo, useRef } from "react";

import { ScrollArea } from "../controls/ScrollArea.tsx";
import { countWords } from "../domain/copyParts.ts";
import { Icon } from "../look/Icon.tsx";

interface TextPanelProps {
  readonly text: string;
  readonly hasLinksToFetch: boolean;
  readonly isMarked: boolean;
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

/** The exact text that Copy takes. It is no window: the page beside it stays usable. */
export function TextPanel({ text, hasLinksToFetch, isMarked, onClose }: TextPanelProps) {
  const ref = useRef<HTMLDivElement>(null);
  const blocks = useMemo(() => toBlocks(text), [text]);
  useEffect(() => {
    if (!isMarked || !ref.current) return;
    ref.current.focus();
    window.getSelection()?.selectAllChildren(ref.current);
  }, [isMarked]);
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
        <p>
          {hasLinksToFetch
            ? "The agent fetches the linked files from the web."
            : "Everything is in the text."}
        </p>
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
