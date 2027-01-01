import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };

export type CardStage = string;

export const CARD_STAGES_LIFECYCLE: readonly CardStage[] = taxonomy.cardStages.lifecycle;

export const CARD_STAGE_ANYTIME: CardStage = taxonomy.cardStages.anytime;

export const MERGING_CARDS: ReadonlySet<string> = new Set(taxonomy.mergingCards);

interface PermissionRange {
  readonly atLeast: string;
  readonly atMost: string;
}

export const OUTPUT_MODE_RANGES: ReadonlyMap<string, PermissionRange> = new Map(
  Object.entries(taxonomy.outputModes),
);

export const VOCAB_SCOPES: readonly string[] = taxonomy.vocabScopes;
