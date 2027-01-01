import type { BarPart, PartChange } from "../domain/barParts.ts";
import { Icon } from "../look/Icon.tsx";
import { signOf } from "./partSigns.ts";

interface PartsListProps {
  readonly parts: readonly BarPart[];
  readonly onChange: (change: PartChange) => void;
}

const PUT_IN = "Include";

const ACTS: Readonly<Record<PartChange["kind"], string | null>> = {
  "focus-value": null,
  "rules-on": PUT_IN,
  "profile-rules-on": PUT_IN,
  "rules-off": "Leave out",
  "card-off": "Leave out",
  "list-off": "Leave out",
  "clear-task": "Leave out",
  "reset-value": "Set back",
  "reset-setting": "Set back",
  "ask-before-merge": "Ask before merge",
};

export function PartIcon({ id, tone }: Pick<BarPart, "id" | "tone">) {
  const { icon } = signOf(id, tone);
  return icon ? <Icon name={icon} /> : null;
}

interface PartActProps {
  readonly words: string;
  readonly change: PartChange;
  readonly onChange: PartsListProps["onChange"];
}

function PartAct({ words, change, onChange }: PartActProps) {
  const act = ACTS[change.kind];
  if (act === null) return null;
  if (act === PUT_IN) {
    return (
      <button
        type="button"
        className="text-button part-act"
        aria-label={`${act}: ${words.replace(" left out", "")}`}
        onClick={() => onChange(change)}
      >
        {act}
      </button>
    );
  }
  return (
    <button
      type="button"
      className="icon-button"
      aria-label={`${act}: ${words}`}
      title={act}
      onClick={() => onChange(change)}
    >
      <Icon name="close" />
    </button>
  );
}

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
          {change ? <PartAct words={words} change={change} onChange={onChange} /> : null}
        </li>
      ))}
    </ul>
  );
}
