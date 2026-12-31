import { useId } from "react";

import { href } from "../domain/addresses.ts";
import { pluralizeLines } from "../domain/ownRules.ts";
import { useApp } from "../frame/AppContext.tsx";
import { CopyButton } from "./CopyButton.tsx";
import { Switch } from "./Switch.tsx";

const OWN_RULES = href({ kind: "own-rules" });

function recognize(text: string): string {
  const lines = text.split("\n").map((line) => line.trim());
  const headings = lines.filter((line) => /^#{1,6}\s/.test(line));
  const shown = headings.length > 0 ? headings : lines.filter(Boolean).slice(0, 1);
  return shown.map((line) => line.replace(/^(#{1,6}|[-*])\s+/, "")).join(" · ");
}

/** The person's standing rules as one row: beside the task of a prompt and at the top of Cards. */
export function YourRulesRow({ withCopy }: { readonly withCopy: boolean }) {
  const { temporaryRules, ownRules } = useApp().cards;
  const id = useId();
  if (ownRules.lines === 0) {
    return (
      <div className="your-rules">
        <strong>Your rules</strong>
        <p className="your-rules-empty muted small">
          Nothing written yet. Write rules once, and they go into every prompt that you copy.
          <a className="text-button" href={OWN_RULES}>
            Write
          </a>
        </p>
      </div>
    );
  }
  const { included, lines, setIncluded } = ownRules;
  return (
    <div className="your-rules">
      <div className="row" data-on={included || undefined}>
        <Switch
          id={id}
          on={included}
          describedBy={`${id}-text`}
          onSwitch={() => setIncluded(!included)}
        />
        <div className="row-words">
          <label htmlFor={id}>
            <strong>Your rules</strong>
          </label>{" "}
          <span className="muted">{pluralizeLines(lines)}</span>
          <span className="row-purpose" id={`${id}-text`}>
            {included
              ? recognize(temporaryRules)
              : "left out until you switch them on; a new browser tab starts with them on"}
          </span>
        </div>
        <span className="row-controls">
          <a className="copy-button" href={OWN_RULES} aria-label="Edit your rules">
            Edit
          </a>
          {withCopy ? (
            <CopyButton name="Your rules" request={{ from: "extras", take: ["own-rules"] }} />
          ) : null}
        </span>
      </div>
    </div>
  );
}
