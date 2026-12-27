import taxonomy from "../../prompts/taxonomy.json" with { type: "json" };

export interface VocabFamilySpec {
  readonly slug: string;
  readonly label: string;
  readonly description: string;
}

const KNOWN_LIFECYCLE_STAGES = [
  "0 Discover",
  "1 Prototype",
  "2 Design",
  "3 Implement",
  "4 Verify",
  "5 Deliver",
] as const;

const KNOWN_ANYTIME_STAGE = "Anytime" as const;

type LifecycleCardStage = (typeof KNOWN_LIFECYCLE_STAGES)[number];
type AnytimeCardStage = typeof KNOWN_ANYTIME_STAGE;
export type CardStage = LifecycleCardStage | AnytimeCardStage;

const LIFECYCLE_STAGE_MAP: ReadonlyMap<string, LifecycleCardStage> = new Map(
  KNOWN_LIFECYCLE_STAGES.map((stage) => [stage, stage]),
);

function parseLifecycleStages(raw: readonly string[]): readonly LifecycleCardStage[] {
  if (raw.length !== KNOWN_LIFECYCLE_STAGES.length) {
    throw new Error(
      `prompts/taxonomy.json cardStages.lifecycle length (${raw.length}) drifted from web/src/taxonomy.ts`,
    );
  }
  return raw.map((value, index) => {
    const matched = LIFECYCLE_STAGE_MAP.get(value);
    if (!matched || matched !== KNOWN_LIFECYCLE_STAGES[index]) {
      throw new Error(
        `prompts/taxonomy.json cardStages.lifecycle[${index}] ("${value}") drifted from web/src/taxonomy.ts`,
      );
    }
    return matched;
  });
}

function parseAnytimeStage(raw: string): AnytimeCardStage {
  if (raw !== KNOWN_ANYTIME_STAGE) {
    throw new Error(
      `prompts/taxonomy.json cardStages.anytime ("${raw}") drifted from web/src/taxonomy.ts`,
    );
  }
  return KNOWN_ANYTIME_STAGE;
}

export const CARD_STAGES_LIFECYCLE: readonly LifecycleCardStage[] = parseLifecycleStages(
  taxonomy.cardStages.lifecycle,
);

export const CARD_STAGE_ANYTIME: AnytimeCardStage = parseAnytimeStage(taxonomy.cardStages.anytime);

export const VOCAB_FAMILIES: readonly VocabFamilySpec[] = taxonomy.vocabFamilies;

export const VOCAB_SCOPES: readonly string[] = taxonomy.vocabScopes;
