import { groupCardsByStage } from "../domain/cards.ts";
import type { PromptCard } from "../domain/types.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { cardStageLook } from "../look/look.ts";
import { CARD_STAGE_ANYTIME } from "../taxonomy.ts";
import { Markdown } from "./Markdown.tsx";
import { Row } from "./Row.tsx";

const CARDS_PATH = "prompts/cards/README.md";

const byTitle = (a: PromptCard, b: PromptCard) => a.title.localeCompare(b.title, "en");

const STAGES = groupCardsByStage(manifest.cards).map(({ stage, cards }) => ({
  stage,
  cards: cards.toSorted(byTitle),
}));
type Stage = (typeof STAGES)[number];

function inHalves<T>(items: readonly T[]): readonly (readonly T[])[] {
  const half = Math.ceil(items.length / 2);
  return [items.slice(0, half), items.slice(half)].filter((part) => part.length > 0);
}

const isAnytime = ({ stage }: Stage) => stage === CARD_STAGE_ANYTIME;
const WORK = inHalves(STAGES.filter((group) => !isAnytime(group)));
const ANYTIME = STAGES.filter(isAnytime);

const stageName = (stage: string): string => stage.replace(/^\d+\s+/, "");

interface CardGridProps {
  readonly withCopy: boolean;
  readonly openCard?: string | null;
}

export function CardGrid({ withCopy, openCard = null }: CardGridProps) {
  const { cards } = useApp();
  const Heading = withCopy ? "h2" : "h3";
  const row = ({ slug, title, whenToUse, content, background }: PromptCard) => (
    <Row
      key={slug}
      card={slug}
      name={title}
      purpose={whenToUse}
      text={content}
      background={<Markdown content={`Background: ${background}`} path={CARDS_PATH} />}
      on={cards.selectedSlugs.includes(slug)}
      isOpen={openCard === slug}
      onSwitch={() => cards.toggleSelect(slug)}
      {...(withCopy
        ? { copy: { kind: "extras", task: "", lists: [], cards: [slug], ownRules: false } }
        : {})}
    />
  );
  const panel = (group: Stage) => {
    const { stage, cards: rows } = group;
    const { hue, icon } = cardStageLook(stage);
    return (
      <section key={stage} className="card-stage" data-stage={stage} data-hue={hue}>
        <Heading>
          <Icon name={icon} />
          {stageName(stage)} <small>{rows.length}</small>
        </Heading>
        <div className="card-rows">
          {(isAnytime(group) ? inHalves(rows) : [rows]).map((part) => (
            <div key={part[0]?.slug}>{part.map(row)}</div>
          ))}
        </div>
      </section>
    );
  };
  return (
    <div className="card-grid">
      <div className="card-columns">
        {[...WORK, ANYTIME].map((stages) => (
          <div key={stages[0]?.stage} className="card-stages">
            {stages.map(panel)}
          </div>
        ))}
      </div>
    </div>
  );
}
