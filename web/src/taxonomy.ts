import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };

export interface VocabFamilySpec {
  readonly slug: string;
  readonly label: string;
  readonly description: string;
}

export const CARD_STAGES_LIFECYCLE: readonly string[] = taxonomy.cardStages.lifecycle;

export const CARD_STAGE_ANYTIME: string = taxonomy.cardStages.anytime;

export type CardStage = (typeof CARD_STAGES_LIFECYCLE)[number] | typeof CARD_STAGE_ANYTIME;

export const VOCAB_FAMILIES: readonly VocabFamilySpec[] = taxonomy.vocabFamilies;

export const VOCAB_SCOPES: readonly string[] = taxonomy.vocabScopes;
