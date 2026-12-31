import { useRef, useState } from "react";

import { SwitchLine } from "../controls/Switch.tsx";
import { countLines, pluralizeLines } from "../domain/ownRules.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { placeOf } from "../frame/places.ts";
import { Icon } from "../look/Icon.tsx";
import { clockTime } from "../state/clock.ts";
import { EarlierTexts } from "./EarlierTexts.tsx";
import { RulesRail } from "./RulesRail.tsx";
import { useSectionsBeside } from "./useSectionsBeside.ts";

const LEAD =
  "Your standing rules. While “Include in prompts” is on, they go into every prompt that you copy. They stay in this browser and are never in a link.";
const EXAMPLE = "- Tell me first what you will do.\n- Give each agent its own worktree.";
const LONG_ENOUGH = 40;

interface Pasted {
  readonly whole: string;
  readonly added: string;
}

function findPasted(before: string, after: string): Pasted | null {
  const old = before.trim();
  if (old.length < LONG_ENOUGH || !after.includes(old)) return null;
  const added = after.replace(old, () => "").trim();
  return added.length >= old.length / 2 ? { whole: after, added } : null;
}

export function YourRulesPage() {
  const field = useRef<HTMLTextAreaElement>(null);
  const isBeside = useSectionsBeside();
  const { route, cards, saving, activeProfile, handleExportJson, openWindow } = useApp();
  const { temporaryRules: text, setTemporaryRules, ownRules } = cards;
  const [pasted, setPasted] = useState<Pasted | null>(null);
  const { lines, included, setIncluded } = ownRules;
  const profileLines = activeProfile.builtin ? 0 : countLines(activeProfile.body);
  const saved =
    saving.state === "failed"
      ? "Not saved"
      : [
          saving.at === null ? "Saved" : `Saved ${clockTime(saving.at)}`,
          pluralizeLines(lines),
        ].join(" · ");
  return (
    <>
      <div className="reading-page" data-hue={placeOf(route).look.hue}>
        <div className="reading-sheet your-rules-page">
          <PageHead title="Your rules" lead={LEAD} />
          <div className="your-rules-state small">
            <span className={saving.state === "failed" ? "danger" : "muted"}>
              {lines > 0 || saving.state === "failed" ? saved : ""}
            </span>
            <EarlierTexts />
            <button type="button" className="text-button" onClick={handleExportJson}>
              Save backup
            </button>
          </div>
          {pasted?.whole === text ? (
            <p className="page-note">
              <Icon name="warn" />
              The field holds the old and the new text.{" "}
              <button
                type="button"
                className="text-button"
                onClick={() => ownRules.keepOnly(pasted.added)}
              >
                Keep only the new one
              </button>
            </p>
          ) : null}
          <textarea
            ref={field}
            aria-label="Your rules"
            spellCheck={false}
            value={text}
            placeholder={EXAMPLE}
            onChange={({ target }) => {
              setPasted(findPasted(text, target.value));
              setTemporaryRules(target.value);
            }}
          />
          {profileLines > 0 ? (
            <p className="your-rules-profile muted">
              The profile {activeProfile.name} adds {pluralizeLines(profileLines)} of its own.{" "}
              {activeProfile.optInDeploy ? null : (
                <button
                  type="button"
                  className="text-button"
                  onClick={() => openWindow({ kind: "settings", profileId: activeProfile.id })}
                >
                  Edit them
                </button>
              )}
            </p>
          ) : null}
        </div>
        {isBeside ? <RulesRail text={text} field={field} /> : null}
      </div>
      <Bar
        name={lines > 0 ? "Your rules" : null}
        hint={pluralizeLines(lines)}
        request={lines > 0 ? { from: "extras", take: ["own-rules"] } : null}
        label="Copy your rules"
      >
        <SwitchLine
          words="Include in prompts"
          on={included}
          onSwitch={() => setIncluded(!included)}
        />
      </Bar>
    </>
  );
}
