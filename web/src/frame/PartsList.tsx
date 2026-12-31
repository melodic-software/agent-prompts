import type { BarPart, PartChange } from "../domain/barParts.ts";
import { Icon } from "../look/Icon.tsx";
import { signOf } from "./partSigns.ts";

interface PartsListProps {
  readonly parts: readonly BarPart[];
  readonly onChange: (change: PartChange) => void;
}

const PUTS_BACK: readonly PartChange["kind"][] = ["rules-on", "profile-rules-on"];

export function PartIcon({ id, tone }: Pick<BarPart, "id" | "tone">) {
  const { icon } = signOf(id, tone);
  return icon ? <Icon name={icon} /> : null;
}

/** The parts of the copy, each with a way to leave it out. The same list stands in the bar and in the sheet above it. */
export function PartsList({ parts, onChange }: PartsListProps) {
  return (
    <ul className="bar-parts">
      {parts.map(({ id, words, tone, change }) => (
        <li key={id} className="part" data-tone={tone} data-hue={signOf(id, tone).hue}>
          <PartIcon id={id} tone={tone} />
          {change?.kind === "focus-value" ? (
            <button type="button" className="text-button" onClick={() => onChange(change)}>
              {words}
            </button>
          ) : (
            <span>{words}</span>
          )}
          {change && PUTS_BACK.includes(change.kind) ? (
            <button
              type="button"
              className="text-button part-act"
              aria-label={`Include: ${words.replace(" left out", "")}`}
              onClick={() => onChange(change)}
            >
              Include
            </button>
          ) : null}
          {change && change.kind !== "focus-value" && !PUTS_BACK.includes(change.kind) ? (
            <button
              type="button"
              className="icon-button"
              aria-label={`Leave out: ${words}`}
              title="Leave out"
              onClick={() => onChange(change)}
            >
              <Icon name="close" />
            </button>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
