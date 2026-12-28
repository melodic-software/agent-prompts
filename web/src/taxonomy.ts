import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };

export interface VocabFamilySpec {
  readonly slug: string;
  readonly label: string;
  readonly description: string;
}

export type CardStage = string;

export const CARD_STAGES_LIFECYCLE: readonly CardStage[] = taxonomy.cardStages.lifecycle;

export const CARD_STAGE_ANYTIME: CardStage = taxonomy.cardStages.anytime;

export const VOCAB_FAMILIES: readonly VocabFamilySpec[] = taxonomy.vocabFamilies;

export const VOCAB_SCOPES: readonly string[] = taxonomy.vocabScopes;
