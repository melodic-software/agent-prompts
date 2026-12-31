import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };

export interface VocabFamilySpec {
  readonly slug: string;
  readonly label: string;
  readonly description: string;
}

export type CardStage = string;

export const CARD_STAGES_LIFECYCLE: readonly CardStage[] = taxonomy.cardStages.lifecycle;

export const CARD_STAGE_ANYTIME: CardStage = taxonomy.cardStages.anytime;

/** The OUTPUT_MODE values of the prompts, by whether the agent only reads or may change something. */
export const TASK_OUTPUT_MODES: Readonly<Record<"reading" | "changing", readonly string[]>> =
  taxonomy.outputModes;

export const VOCAB_FAMILIES: readonly VocabFamilySpec[] = taxonomy.vocabFamilies;

export const VOCAB_SCOPES: readonly string[] = taxonomy.vocabScopes;
