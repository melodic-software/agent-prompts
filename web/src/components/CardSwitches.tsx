import { useId, useState } from "react";

import { composeCombinedCards, groupCardsByStage } from "../domain/cards.ts";
import type { PromptCard } from "../domain/types.ts";
import type { useCardsState } from "../state/useCardsState.ts";
import { Icon } from "./Icons.tsx";
import { SwitchRow } from "./Switch.tsx";
import { TemporaryRulesField } from "./TemporaryRulesField.tsx";

interface CardSwitchesProps {
  readonly cards: readonly PromptCard[];
  readonly state: ReturnType<typeof useCardsState>;
}

export function CardSwitches({ cards, state }: CardSwitchesProps) {
  const [open, setOpen] = useState(true);
  const regionId = useId();
  const { ordered } = composeCombinedCards(cards, state.selectedSlugs);
  const summary = [
    ordered.length > 0 ? ordered.map((card) => card.title).join(", ") : "No cards on",
    state.ownRules.included && state.temporaryRules.trim() ? "temporary rules" : "",
  ];

  return (
    <div className="collapse-card" data-testid="card-switches">
      <button
        type="button"
        className="collapse-trigger"
        aria-expanded={open}
        aria-controls={regionId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="collapse-summary">
          <strong>Cards</strong>
          <span>{summary.filter(Boolean).join(" · ")}</span>
        </span>
        <Icon name={open ? "chevronUp" : "chevronDown"} small />
      </button>

      <div id={regionId} className={`collapse-region ${open ? "open" : ""}`} inert={!open}>
        <div className="collapse-inner">
          <div className="collapse-body">
            <TemporaryRulesField
              value={state.temporaryRules}
              saving={state.ownRules.saving}
              onChange={state.setTemporaryRules}
            />
            <div className="card-switch-groups">
              {groupCardsByStage(cards).map((group) => (
                <section key={group.stage} aria-label={group.stage}>
                  <h2>{group.stage}</h2>
                  {group.cards.map((card) => (
                    <SwitchRow
                      key={card.slug}
                      title={card.title}
                      hint={card.whenToUse}
                      testId={`switch-card-${card.slug}`}
                      checked={state.selectedSlugs.includes(card.slug)}
                      onToggle={() => state.toggleSelect(card.slug)}
                    />
                  ))}
                </section>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
