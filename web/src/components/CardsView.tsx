import { useMemo } from "react";

import type { BuiltCopy } from "../domain/buildCopy.ts";
import {
  ALL_CARD_STAGES,
  ANYTIME_CARD_STAGE,
  composeCombinedCards,
  filterCards,
  groupLifecycleCards,
  selectAnytimeCards,
} from "../domain/cards.ts";
import { countWords, describeParts } from "../domain/copyParts.ts";
import { describeLinkCopy } from "../domain/linkContents.ts";
import type { AppRoute } from "../domain/routing.ts";
import type { ActiveTab, PromptCard } from "../domain/types.ts";
import { type CopyFn, type CopyTextFn, useCopiedKey } from "../state/uiHooks.ts";
import type { useCardsState } from "../state/useCardsState.ts";
import { CopyActionButton } from "./CopyActionButton.tsx";
import { Icon } from "./Icons.tsx";
import { InlineCodeText } from "./MarkdownContent.tsx";
import { SearchEmptyState } from "./SearchEmptyState.tsx";
import { SearchField } from "./SearchField.tsx";
import { TemporaryRulesField } from "./TemporaryRulesField.tsx";

interface CardsViewProps {
  readonly cards: readonly PromptCard[];
  readonly state: ReturnType<typeof useCardsState>;
  readonly combined: BuiltCopy | null;
  readonly buildShareUrl: (route: AppRoute) => string;
  readonly onCopy: CopyFn;
  readonly onCopyText: CopyTextFn;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

function describeContents({ text, parts }: BuiltCopy): string {
  const contents = parts.filter(({ kind }) => kind !== "prompt");
  return `${describeParts(contents, true)} · ${countWords(text)}w`;
}

function CardPayloadPreview({ content }: { readonly content: string }) {
  const lines = content
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
  const lead = lines[0] ?? "";
  const bullets = lines.slice(1).map((line) => line.replace(/^-\s+/, ""));
  return (
    <div className="prompt-card-body">
      <p className="prompt-card-lead">
        <InlineCodeText text={lead} />
      </p>
      {bullets.length > 0 ? (
        <ul className="prompt-card-bullets">
          {bullets.map((bullet) => (
            <li key={bullet}>
              <InlineCodeText text={bullet.replace(/\*\*([^*]+)\*\*/g, "$1")} />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

interface SoundboardCardTileProps {
  readonly card: PromptCard;
  readonly selected: boolean;
  readonly copied: boolean;
  readonly onToggleSelect: (slug: string) => void;
  readonly onCopy: (card: PromptCard) => void;
  readonly onOpenOwner: (path: string) => void;
}

function SoundboardCardTile({
  card,
  selected,
  copied,
  onToggleSelect,
  onCopy,
  onOpenOwner,
}: SoundboardCardTileProps) {
  return (
    <article
      className={`soundboard-card ${selected ? "is-selected" : ""}`.trim()}
      data-testid={`prompt-card-${card.slug}`}
    >
      <div className="soundboard-card-head">
        <div className="soundboard-card-title-row">
          <h3 className="soundboard-card-title">{card.title}</h3>
          <span className="soundboard-word-badge tabular">{card.words}w</span>
        </div>
        <div className="soundboard-card-meta">
          <code className="inline-code">{card.slug}</code>
          <span className="soundboard-card-trigger">{card.whenToUse}</span>
        </div>
      </div>

      <CardPayloadPreview content={card.content} />

      <div className="soundboard-card-foot">
        <div className="soundboard-card-actions">
          <CopyActionButton
            variant="primary"
            copied={copied}
            icon="copy"
            label="Copy"
            testId={`copy-card-${card.slug}`}
            ariaLabel={`Copy ${card.title}`}
            onClick={() => onCopy(card)}
          />
          <button
            type="button"
            className={`btn btn-secondary btn-sm ${selected ? "is-selected" : ""}`.trim()}
            aria-pressed={selected}
            data-testid={`select-card-${card.slug}`}
            onClick={() => onToggleSelect(card.slug)}
          >
            <Icon name={selected ? "check" : "plus"} small />
            {selected ? "Selected" : "Combine"}
          </button>
        </div>

        {card.deepOwnerPath ? (
          <button
            type="button"
            className="btn btn-quiet btn-sm soundboard-owner-link"
            title={`Open deep reference: ${card.deepOwnerLabel}`}
            onClick={() => onOpenOwner(card.deepOwnerPath)}
          >
            Deep ref
          </button>
        ) : null}
      </div>
    </article>
  );
}

export function CardsView(props: CardsViewProps) {
  const { cards, state, combined, buildShareUrl, onCopy, onCopyText, onOpenDoc } = props;
  const { copiedKey, markCopied } = useCopiedKey();

  const filtered = useMemo(
    () => filterCards(cards, { query: state.search, stage: state.stageFilter }),
    [cards, state.search, state.stageFilter],
  );
  const lifecycleGroups = useMemo(() => groupLifecycleCards(filtered), [filtered]);
  const anytimeCards = useMemo(() => selectAnytimeCards(filtered), [filtered]);
  const selectedSet = useMemo(() => new Set(state.selectedSlugs), [state.selectedSlugs]);
  const selectedCards = useMemo(
    () => composeCombinedCards(cards, state.selectedSlugs).ordered,
    [cards, state.selectedSlugs],
  );

  const stageCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const card of cards) counts.set(card.stage, (counts.get(card.stage) ?? 0) + 1);
    return counts;
  }, [cards]);

  function copySingleCard({ slug }: PromptCard) {
    const choice = { kind: "extras", task: "", lists: [], cards: [slug], ownRules: false } as const;
    void onCopy(choice, () => markCopied(slug));
  }

  function copyCombined() {
    void onCopy({ from: "extras", take: ["cards", "own-rules"] }, () => markCopied("__combined__"));
  }

  function copyShareLink() {
    const href = buildShareUrl(state.currentCardsRoute);
    const ownRules = state.ownRules.included && state.temporaryRules.trim() !== "";
    void onCopyText(href, describeLinkCopy("Copied cards link", { ownRules }), () =>
      markCopied("__link__"),
    );
  }

  return (
    <div className={`cards-view ${combined ? "has-tray" : ""}`.trim()}>
      <header className="cards-header">
        <div>
          <h1 className="cards-title">Injectable prompt cards</h1>
          <p className="cards-subtitle">
            Short rules to add at any time in a session. Follow the 0-to-5 sequence as work
            progresses, or click Anytime controls to steer concurrent sessions.
          </p>
        </div>

        <div className="cards-controls">
          <SearchField
            id="cardsSearch"
            label="Filter prompt cards"
            placeholder="Filter cards by title, slug, trigger, or text…"
            value={state.search}
            onChange={state.setSearch}
          />
        </div>

        <fieldset className="chip-row cards-stage-rail" aria-label="Filter by lifecycle stage">
          <button
            type="button"
            className={`chip ${state.stageFilter === "all" ? "is-active" : ""}`.trim()}
            aria-pressed={state.stageFilter === "all"}
            data-testid="cards-stage-all"
            onClick={() => state.setStageFilter("all")}
          >
            <span>All stages</span>
            <span className="field-hint tabular">{cards.length}</span>
          </button>
          {ALL_CARD_STAGES.map((stage) => {
            const active = state.stageFilter === stage;
            const count = stageCounts.get(stage) ?? 0;
            return (
              <button
                key={stage}
                type="button"
                className={`chip ${active ? "is-active" : ""} ${stage === ANYTIME_CARD_STAGE ? "chip-anytime" : ""}`.trim()}
                aria-pressed={active}
                data-testid={`cards-stage-${stage.toLowerCase().replace(/\s+/g, "-")}`}
                onClick={() => state.setStageFilter(stage)}
              >
                <span>{stage}</span>
                <span className="field-hint tabular">{count}</span>
              </button>
            );
          })}
        </fieldset>

        <TemporaryRulesField
          value={state.temporaryRules}
          saving={state.ownRules.saving}
          onChange={state.setTemporaryRules}
        />
      </header>

      {filtered.length === 0 ? (
        <SearchEmptyState
          noun="cards"
          query={state.search}
          clearLabel="Reset filters"
          onClear={state.clearFilters}
        />
      ) : (
        <div className="cards-sections">
          {lifecycleGroups.length > 0 ? (
            <section className="cards-zone" aria-labelledby="cardsLifecycleHeading">
              <div className="cards-zone-head">
                <h2 id="cardsLifecycleHeading" className="cards-zone-title">
                  Lifecycle sequence (0 Discover → 5 Deliver)
                </h2>
                <p className="field-hint">
                  Inject at stage transitions so only the active lens sits at the tail of context.
                </p>
              </div>

              <div className="cards-stage-list">
                {lifecycleGroups.map((group) => (
                  <div key={group.stage} className="cards-stage-group">
                    <div className="cards-stage-group-head">
                      <span className="tag tag-accent">{group.stage}</span>
                      <span className="field-hint tabular">
                        {group.cards.length} card{group.cards.length === 1 ? "" : "s"}
                      </span>
                    </div>
                    <div className="cards-grid">
                      {group.cards.map((card) => (
                        <SoundboardCardTile
                          key={card.slug}
                          card={card}
                          selected={selectedSet.has(card.slug)}
                          copied={copiedKey === card.slug}
                          onToggleSelect={state.toggleSelect}
                          onCopy={copySingleCard}
                          onOpenOwner={(ownerPath) => onOpenDoc("rules", ownerPath)}
                        />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          ) : null}

          {anytimeCards.length > 0 ? (
            <section
              className="cards-zone cards-zone-anytime"
              aria-labelledby="cardsAnytimeHeading"
            >
              <div className="cards-zone-head">
                <h2 id="cardsAnytimeHeading" className="cards-zone-title">
                  Anytime session controls
                </h2>
                <p className="field-hint">
                  Operational soundboard prompts for autonomy, peer deconfliction, status checks,
                  unattended runs, pause, and resume.
                </p>
              </div>

              <div className="cards-grid">
                {anytimeCards.map((card) => (
                  <SoundboardCardTile
                    key={card.slug}
                    card={card}
                    selected={selectedSet.has(card.slug)}
                    copied={copiedKey === card.slug}
                    onToggleSelect={state.toggleSelect}
                    onCopy={copySingleCard}
                    onOpenOwner={(ownerPath) => onOpenDoc("rules", ownerPath)}
                  />
                ))}
              </div>
            </section>
          ) : null}
        </div>
      )}

      {combined ? (
        <aside
          className="cards-tray"
          aria-label="Combined cards selection"
          data-testid="cards-tray"
        >
          <div className="cards-tray-inner">
            <div className="cards-tray-pills">
              <span className="cards-tray-count tabular">{describeContents(combined)}</span>
              {selectedCards.map((card) => (
                <button
                  key={card.slug}
                  type="button"
                  className="chip is-active"
                  title={`Remove ${card.title}`}
                  onClick={() => state.removeCard(card.slug)}
                >
                  <span>{card.slug}</span>
                  <Icon name="close" small />
                </button>
              ))}
            </div>

            <div className="cards-tray-actions">
              <CopyActionButton
                variant="primary"
                copied={copiedKey === "__combined__"}
                icon="copy"
                label="Copy combined"
                testId="copy-combined-cards"
                isMain
                onClick={copyCombined}
              />
              <CopyActionButton
                variant="secondary"
                copied={copiedKey === "__link__"}
                icon="link"
                label="Copy link"
                testId="copy-cards-link"
                onClick={copyShareLink}
              />
              <button
                type="button"
                className="btn btn-quiet btn-sm"
                data-testid="clear-selected-cards"
                onClick={state.clearSelection}
              >
                Clear
              </button>
            </div>
          </div>
        </aside>
      ) : null}
    </div>
  );
}
