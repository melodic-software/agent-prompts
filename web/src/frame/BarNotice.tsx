import { pluralizeLines } from "../domain/ownRules.ts";
import { Icon } from "../look/Icon.tsx";
import { useApp } from "./AppContext.tsx";
import { changeAndFocus, MAIN_COPY, PAGE_TITLE } from "./focus.ts";

/** A state that needs an answer, directly above the bar until it is settled. */
export function BarNotice() {
  const app = useApp();
  const { notice, cards, handleExportJson, retrySave, exportUnreadable } = app;
  if (notice === "not-saved") {
    return (
      <p className="bar-notice" data-tone="danger">
        <Icon name="warn" />
        <span>Not saved in this browser.</span>
        <button type="button" className="text-button" onClick={handleExportJson}>
          Save backup
        </button>
        <button type="button" className="text-button" onClick={retrySave}>
          Try again
        </button>
      </p>
    );
  }
  if (notice === "unreadable") {
    return (
      <p className="bar-notice" data-tone="danger">
        <Icon name="warn" />
        <span>Your saved data could not be read. A copy of it is kept.</span>
        <button type="button" className="text-button" onClick={exportUnreadable}>
          Save that copy
        </button>
      </p>
    );
  }
  const { lines, loss, restore, keepCurrent } = cards.ownRules;
  if (notice !== "rules-loss" || !loss) return null;
  const settle = (answer: () => void) => () => changeAndFocus(answer, MAIN_COPY, PAGE_TITLE);
  return (
    <p className="bar-notice">
      <Icon name="warn" />
      <span>
        Your rules have {pluralizeLines(lines)} now, before {loss.lines}.
      </span>
      <button type="button" className="text-button" onClick={settle(() => restore(loss))}>
        Bring back
      </button>
      <button type="button" className="text-button" onClick={settle(keepCurrent)}>
        Keep
      </button>
    </p>
  );
}
