import { CARD_STAGE_ANYTIME, CARD_STAGES_LIFECYCLE } from "../taxonomy.ts";
import type { CardStage, PromptCard } from "./types.ts";

const LIFECYCLE_CARD_STAGES: readonly CardStage[] = CARD_STAGES_LIFECYCLE;

export const ANYTIME_CARD_STAGE: CardStage = CARD_STAGE_ANYTIME;

export const ALL_CARD_STAGES: readonly CardStage[] = [...LIFECYCLE_CARD_STAGES, ANYTIME_CARD_STAGE];

export function resolveCardStageParam(raw: string | null | undefined): string {
  const value = raw?.trim() ?? "";
  if (!value || value.toLowerCase() === "all") return "all";
  return ALL_CARD_STAGES.find((stage) => stage.toLowerCase() === value.toLowerCase()) ?? "all";
}

export function resolveCardSlugs(
  cards: readonly PromptCard[],
  slugs: readonly string[],
): readonly string[] {
  const valid = new Set(cards.map((card) => card.slug));
  return Array.from(new Set(slugs.map((s) => s.trim()).filter((s) => valid.has(s))));
}

interface CardStageGroup {
  readonly stage: CardStage;
  readonly cards: readonly PromptCard[];
}

/** Stages in the order of the work, and the cards of each stage in the order in which they are copied. */
export function groupCardsByStage(
  cards: readonly PromptCard[],
  stages: readonly CardStage[] = ALL_CARD_STAGES,
): readonly CardStageGroup[] {
  return stages
    .map((stage) => ({
      stage,
      cards: cards
        .filter((card) => card.stage === stage)
        .sort((a, b) => a.catalogOrder - b.catalogOrder),
    }))
    .filter((group) => group.cards.length > 0);
}

export const pluralizeCards = (count: number): string => `${count} card${count === 1 ? "" : "s"}`;

export function composeCombinedCards(
  cards: readonly PromptCard[],
  selectedSlugs: readonly string[],
): {
  readonly text: string;
  readonly ordered: readonly PromptCard[];
  readonly totalWords: number;
} {
  const selected = new Set(selectedSlugs);
  const ordered = cards
    .filter((card) => selected.has(card.slug))
    .sort((a, b) => a.stageOrder - b.stageOrder || a.catalogOrder - b.catalogOrder);
  const text = ordered.map((card) => card.content.trim()).join("\n\n");
  const totalWords = ordered.reduce((sum, card) => sum + card.words, 0);
  return { text, ordered, totalWords };
}

/** The text a session adds after a prompt: the cards that are on, then the person's own rules. */
export function composeSessionAddendum(
  cards: readonly PromptCard[],
  selectedSlugs: readonly string[],
  temporaryRules: string,
): string {
  const own = temporaryRules.trim();
  return [composeCombinedCards(cards, selectedSlugs).text, own && `## My rules\n\n${own}`]
    .filter(Boolean)
    .join("\n\n");
}
