import { useId } from "react";

import { href } from "../domain/addresses.ts";
import { pluralizeLines } from "../domain/ownRules.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";
import { KIND } from "../look/look.ts";
import { CopyButton } from "./CopyButton.tsx";
import { Switch } from "./Switch.tsx";
import { Tile } from "./Tile.tsx";

const OWN_RULES = href({ kind: "own-rules" });
const LEFT_OUT = "left out until you switch them on; a new browser tab starts with them on";

function recognize(text: string): string {
  const lines = text.split("\n").map((line) => line.trim());
  const headings = lines.filter((line) => /^#{1,6}\s/.test(line));
  const shown = headings.length > 0 ? headings : lines.filter(Boolean).slice(0, 1);
  return shown.map((line) => line.replace(/^(#{1,6}|[-*])\s+/, "")).join(" · ");
}

/** The person's standing rules in one box: beside the permission of a prompt and in the head of Cards. */
export function YourRulesRow({ withCopy }: { readonly withCopy: boolean }) {
  const { temporaryRules, ownRules } = useApp().cards;
  const id = useId();
  const { included, lines, setIncluded } = ownRules;
  if (lines === 0) {
    return (
      <div className="your-rules" data-hue={KIND.own.hue}>
        <Tile look={KIND.own} />
        <span className="your-rules-name">
          <strong>Your rules</strong> <span className="muted">nothing written yet</span>
        </span>
        <a
          className="quiet-button"
          href={OWN_RULES}
          title="Write rules once, and they go into every prompt that you copy."
        >
          <Icon name="pen" />
          Write
        </a>
      </div>
    );
  }
  const text = included ? recognize(temporaryRules) : LEFT_OUT;
  return (
    <div className="your-rules" data-hue={KIND.own.hue}>
      <Tile look={KIND.own} />
      <span className="your-rules-name">
        <label htmlFor={id}>
          <strong>Your rules</strong>
        </label>{" "}
        <span className="muted">{pluralizeLines(lines)}</span>
      </span>
      <a className="quiet-button" href={OWN_RULES} aria-label="Edit your rules">
        <Icon name="pen" />
        Edit
      </a>
      {withCopy ? (
        <CopyButton name="Your rules" request={{ from: "extras", take: ["own-rules"] }} />
      ) : null}
      <Switch
        id={id}
        on={included}
        describedBy={`${id}-text`}
        onSwitch={() => setIncluded(!included)}
      />
      <span className="your-rules-text" id={`${id}-text`} title={text}>
        {text}
      </span>
    </div>
  );
}
