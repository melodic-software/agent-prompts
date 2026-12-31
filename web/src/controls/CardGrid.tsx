import { groupCardsByStage } from "../domain/cards.ts";
import type { PromptCard } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { cardStageLook } from "../look/look.ts";
import { Row } from "./Row.tsx";

type Stage = ReturnType<typeof groupCardsByStage>[number];

const STAGES_IN_ORDER = groupCardsByStage(manifest.cards);
const LIFECYCLE = STAGES_IN_ORDER.slice(0, -1);
const ANYTIME = STAGES_IN_ORDER.slice(-1);
const EARLY = LIFECYCLE.slice(0, 3);
const LATE = LIFECYCLE.slice(3);

const stageName = (stage: string): string => stage.replace(/^\d+\s+/, "");

interface CardGridProps {
  readonly withCopy: boolean;
  readonly openCard?: string | null;
}

/** The cards in fixed groups. The order is the order in which they are copied, whatever is on. */
export function CardGrid({ withCopy, openCard = null }: CardGridProps) {
  const { cards } = useApp();
  const Heading = withCopy ? "h2" : "h3";
  const row = ({ slug, title, whenToUse, content }: PromptCard) => (
    <Row
      key={slug}
      card={slug}
      name={title}
      purpose={whenToUse}
      text={content}
      on={cards.selectedSlugs.includes(slug)}
      isOpen={openCard === slug}
      onSwitch={() => cards.toggleSelect(slug)}
      {...(withCopy
        ? { copy: { kind: "extras", task: "", lists: [], cards: [slug], ownRules: false } }
        : {})}
    />
  );
  const section = ({ stage, cards: rows }: Stage) => {
    const half = Math.ceil(rows.length / 2);
    const isSplit = stage === ANYTIME[0]?.stage;
    const { hue, icon } = cardStageLook(stage);
    return (
      <section key={stage} data-stage={stage} data-hue={hue}>
        <Heading>
          <Icon name={icon} />
          {stageName(stage)}
        </Heading>
        {isSplit ? (
          <div className="card-halves">
            <div>{rows.slice(0, half).map(row)}</div>
            <div>{rows.slice(half).map(row)}</div>
          </div>
        ) : (
          rows.map(row)
        )}
      </section>
    );
  };
  return (
    <div className="card-grid" data-page={withCopy ? "cards" : "prompt"}>
      <div className="card-columns">
        {[EARLY, LATE, ANYTIME].map((stages) => (
          <div key={stages[0]?.stage} className="card-stages">
            {stages.map(section)}
          </div>
        ))}
      </div>
    </div>
  );
}
