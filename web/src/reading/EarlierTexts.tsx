import { countLines, pluralizeLines } from "../domain/ownRules.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";
import { describeMoment } from "../state/clock.ts";

const MENU = "earlier-texts";

/** The texts that stood in the field before, newest first. */
export function EarlierTexts() {
  const { versions, restore } = useApp().cards.ownRules;
  if (versions.length === 0) return null;
  return (
    <>
      <button type="button" className="text-button" popoverTarget={MENU}>
        <Icon name="clock" />
        Earlier texts
      </button>
      <div id={MENU} className="menu earlier-texts" popover="auto">
        <ul>
          {versions.map((version) => (
            <li key={version.replacedAt}>
              <span>
                {describeMoment(version.replacedAt)}
                <small className="muted"> {pluralizeLines(countLines(version.text))}</small>
              </span>
              <button
                type="button"
                className="text-button"
                popoverTarget={MENU}
                popoverTargetAction="hide"
                onClick={() => restore(version)}
              >
                Bring back
              </button>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
