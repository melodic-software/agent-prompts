import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };
import type { CardStage } from "./domain/types.ts";

export interface VocabFamilySpec {
  readonly slug: string;
  readonly label: string;
  readonly description: string;
}

export const CARD_STAGES_LIFECYCLE: readonly CardStage[] = taxonomy.cardStages
  .lifecycle as readonly CardStage[];

export const CARD_STAGE_ANYTIME: CardStage = taxonomy.cardStages.anytime as CardStage;

export const VOCAB_FAMILIES: readonly VocabFamilySpec[] = taxonomy.vocabFamilies;

export const VOCAB_SCOPES: readonly string[] = taxonomy.vocabScopes;
