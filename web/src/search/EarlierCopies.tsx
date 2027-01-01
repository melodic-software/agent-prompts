import { describePart, describeParts } from "../domain/copyParts.ts";
import { useApp } from "../frame/AppContext.tsx";
import { changeAndFocus } from "../frame/focus.ts";
import { Icon } from "../look/Icon.tsx";
import { HitGroup } from "./HitGroup.tsx";

const SHOWN = 8;
const UNDO_HERE = ".search-results [data-undo]";
const FIRST_COPY = ".search-results [data-hit]";
const FIELD = ".search-field input";

interface EarlierCopiesProps {
  readonly marked: number;
  readonly onMark: (at: number) => void;
}

function EarlierTools() {
  const { recent, canRestore, removeRecent, restoreRecent } = useApp().copies;
  return (
    <>
      {canRestore ? (
        <button
          type="button"
          className="quiet-button"
          data-undo=""
          onClick={() => changeAndFocus(restoreRecent, FIRST_COPY, FIELD)}
        >
          Undo
        </button>
      ) : null}
      {recent.length > 0 ? (
        <button
          type="button"
          className="quiet-button"
          onClick={() => changeAndFocus(removeRecent, UNDO_HERE, FIELD)}
        >
          Remove all
        </button>
      ) : null}
    </>
  );
}

export function EarlierCopies({ marked, onMark }: EarlierCopiesProps) {
  const { recent, takeAgain } = useApp().copies;
  return (
    <HitGroup look={{ hue: "gray", icon: "copy" }} title="Earlier copies" tools={<EarlierTools />}>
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
