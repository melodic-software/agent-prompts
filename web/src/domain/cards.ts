import { CARD_STAGE_ANYTIME, CARD_STAGES_LIFECYCLE } from "../taxonomy.ts";
import { matchesSearchTerms, parseSearchTerms } from "./filter.ts";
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

export function parseCardsHashRoute(
  rest: readonly string[],
  params: URLSearchParams,
  cards: readonly PromptCard[],
): { readonly stage: string; readonly sel: readonly string[]; readonly notice: string | null } {
  const stage = resolveCardStageParam(params.get("stage"));
  const rawSel =
    params
      .get("sel")
      ?.split(",")
      .map((s) => s.trim()) ?? [];
  const sel = resolveCardSlugs(cards, rawSel);
  if (rest.length === 0) return { stage, sel, notice: null };
  const slug = rest[0] ?? "";
  if (rest.length === 1 && cards.some((card) => card.slug === slug)) {
    return { stage, sel: resolveCardSlugs(cards, [slug, ...sel]), notice: null };
  }
  return {
    stage: "all",
    sel,
    notice: `Card "${rest.join("/")}" was not found. Showing all cards.`,
  };
}

export function serializeCardsHashRoute(stage: string, sel: readonly string[]): string {
  const parts: string[] = [];
  const normalizedStage = resolveCardStageParam(stage);
  if (normalizedStage !== "all") parts.push(`stage=${encodeURIComponent(normalizedStage)}`);
  const cleanSel = Array.from(new Set(sel.map((s) => s.trim()).filter(Boolean)));
  if (cleanSel.length > 0) parts.push(`sel=${cleanSel.map(encodeURIComponent).join(",")}`);
  return parts.length > 0 ? `#/cards?${parts.join("&")}` : "#/cards";
}

export function filterCards(
  cards: readonly PromptCard[],
  options: { readonly query: string; readonly stage: string },
): readonly PromptCard[] {
  const terms = parseSearchTerms(options.query);
  const stage = options.stage;
  return cards.filter((card) => {
    if (stage !== "all" && card.stage !== stage) return false;
    return matchesSearchTerms(
      [card.title, card.slug, card.stage, card.whenToUse, card.content],
      terms,
    );
  });
}

interface CardStageGroup {
  readonly stage: CardStage;
  readonly cards: readonly PromptCard[];
}

/** Stages in the order of the work, and the cards of each stage by title. */
export function groupCardsByStage(
  cards: readonly PromptCard[],
  stages: readonly CardStage[] = ALL_CARD_STAGES,
): readonly CardStageGroup[] {
  return stages
    .map((stage) => ({
      stage,
      cards: cards
        .filter((card) => card.stage === stage)
        .sort((a, b) => a.title.localeCompare(b.title, "en")),
    }))
    .filter((group) => group.cards.length > 0);
}

export function groupLifecycleCards(cards: readonly PromptCard[]): readonly CardStageGroup[] {
  return groupCardsByStage(cards, LIFECYCLE_CARD_STAGES);
}

export function selectAnytimeCards(cards: readonly PromptCard[]): readonly PromptCard[] {
  return groupCardsByStage(cards, [ANYTIME_CARD_STAGE])[0]?.cards ?? [];
}

export const pluralizeCards = (count: number): string => `${count} card${count === 1 ? "" : "s"}`;

export function composeCombinedCards(
  cards: readonly PromptCard[],
  selectedSlugs: readonly string[],
): { readonly text: string; readonly ordered: readonly PromptCard[]; readonly totalWords: number } {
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
  return [composeCombinedCards(cards, selectedSlugs).text, own && `## Temporary rules\n\n${own}`]
    .filter(Boolean)
    .join("\n\n");
}
