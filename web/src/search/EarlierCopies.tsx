import { describePart, describeParts } from "../domain/copyParts.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";
import { HitGroup } from "./HitGroup.tsx";

const SHOWN = 8;

interface EarlierCopiesProps {
  readonly marked: number;
  readonly onMark: (at: number) => void;
}

/** The last copies, newest first. Each is taken again with the rules of now. */
export function EarlierCopies({ marked, onMark }: EarlierCopiesProps) {
  const { recent, takeAgain, removeRecent } = useApp().copies;
  return (
    <HitGroup
      look={{ hue: "gray", icon: "copy" }}
      title="Earlier copies"
      tools={
        <button type="button" className="quiet-button" onClick={removeRecent}>
          Remove all
        </button>
      }
    >
      {recent.slice(0, SHOWN).map(({ id, when, parts }, place) => {
        const [first, ...others] = parts;
        const name = first ? describePart(first) : "";
        return (
          <li
            key={id}
            className="hit"
            data-marked={place === marked || undefined}
            onPointerMove={() => onMark(place)}
            onFocus={() => onMark(place)}
          >
            <span className="hit-words">
              <span className="hit-sign">
                <Icon name="copy" />
              </span>
              <span className="hit-name">{name}</span>
              <span className="hit-place">{when}</span>
              <span className="hit-purpose">{describeParts(others, true)}</span>
            </span>
            <button
              type="button"
              className="copy-button"
              data-hit=""
              data-main-copy={place === marked ? "" : undefined}
              aria-label={`Copy ${name} of ${when} again`}
              onClick={() => takeAgain(id)}
            >
              <Icon name="copy" />
              Copy
            </button>
          </li>
        );
      })}
    </HitGroup>
  );
}
