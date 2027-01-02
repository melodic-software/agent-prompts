import type { ReactNode } from "react";

import { CopyButton } from "../controls/CopyButton.tsx";
import { type AppRoute, href } from "../domain/addresses.ts";
import type { CopyRequest } from "../domain/copyChoice.ts";
import { searchWords } from "../domain/filter.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";
import type { Look } from "../look/look.ts";

function MarkedName({ name, query }: { readonly name: string; readonly query: string }) {
  const typed = searchWords(query);
  let at = 0;
  return name.split(/([\p{L}\p{N}]+)/u).map((part) => {
    const key = at;
    at += part.length;
    const word = typed.find((start) => part.toLowerCase().startsWith(start));
    return word ? (
      <span key={key}>
        <mark>{part.slice(0, word.length)}</mark>
        {part.slice(word.length)}
      </span>
    ) : (
      part
    );
  });
}

export interface MarkProps {
  readonly query: string;
  readonly isMarked: boolean;
  readonly onMark: () => void;
}

interface HitRowProps extends MarkProps {
  readonly look: Look;
  readonly name: string;
  readonly place: string;
  readonly opens: AppRoute | (() => void);
  readonly copy: CopyRequest | null;
  readonly children: ReactNode;
}

export function HitRow(props: HitRowProps) {
  const { look, name, place, opens, copy, children, query, isMarked, onMark } = props;
  const { go } = useApp();
  const words = (
    <>
      <span className="hit-sign" data-hue={look.hue}>
        <Icon name={look.icon} />
      </span>
      <span className="hit-name">
        <MarkedName name={name} query={query} />
      </span>
      <span className="hit-place">{place}</span>
      <span className="hit-purpose">{children}</span>
    </>
  );
  return (
    <li className="hit" data-marked={isMarked || undefined} onPointerMove={onMark} onFocus={onMark}>
      {typeof opens === "function" ? (
        <button type="button" className="hit-words" data-hit="" onClick={opens}>
          {words}
        </button>
      ) : (
        <a
          className="hit-words"
          data-hit=""
          href={href(opens)}
          onClick={(event) => {
            if (event.ctrlKey || event.metaKey || event.shiftKey) return;
            event.preventDefault();
            go(opens, { isSearchHit: true });
          }}
        >
          {words}
        </a>
      )}
      {copy ? <CopyButton name={name} request={copy} isMain={isMarked} /> : null}
    </li>
  );
}
