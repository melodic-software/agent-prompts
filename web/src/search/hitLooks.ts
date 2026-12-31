import type { SearchHit } from "../domain/search.ts";
import type { SearchKind } from "../domain/searchIndex.ts";
import type { VocabDoc, VocabPreset } from "../domain/types.ts";
import { placeOf, SIGN } from "../frame/places.ts";
import { cardStageLook, domainLook, KIND, type Look, textLook } from "../look/look.ts";
import { routeOf } from "./hitTargets.ts";

export const KIND_SIGNS: Readonly<
  Record<SearchKind, { readonly look: Look; readonly title: string }>
> = {
  prompt: { look: KIND.prompts, title: "Prompts" },
  card: { look: KIND.cards, title: "Cards" },
  "own-rules": { look: KIND.own, title: "Your rules" },
  rule: { look: KIND.rules, title: "Rules" },
  vocabulary: { look: KIND.vocabulary, title: "Lists" },
  preset: { look: SIGN.presets, title: "Presets" },
  flow: { look: SIGN.flows, title: "Flows" },
  guide: { look: textLook("Guides"), title: "Guides" },
  profile: { look: KIND.settings, title: "Profiles" },
  setting: { look: KIND.settings, title: "Settings" },
  section: { look: KIND.vocabulary, title: "Sections of lists" },
};

const YOURS: Partial<Record<SearchKind, string>> = {
  prompt: "Your prompts",
  vocabulary: "Your lists",
  preset: "Your presets",
};

interface Library {
  readonly allVocabs: readonly VocabDoc[];
  readonly allVocabPresets: readonly Pick<VocabPreset, "id" | "domainSlug">[];
}

/** Where a hit belongs: the color and icon of that place, and its name when the group does not say it. */
export function placeOfHit(
  hit: SearchHit,
  { allVocabs, allVocabPresets }: Library,
): { readonly look: Look; readonly label: string } {
  const { kind, id, own, context } = hit.item;
  const yours = own ? YOURS[kind] : undefined;
  if (yours) return { look: KIND.own, label: yours };
  if (kind === "card") {
    return { look: cardStageLook(context), label: context.replace(/^\d+ /, "") };
  }
  if (kind === "preset" && context) {
    const preset = allVocabPresets.find((candidate) => candidate.id === id);
    return { look: domainLook(preset?.domainSlug), label: context };
  }
  const route = routeOf(hit, allVocabs);
  return { look: route ? placeOf(route).look : KIND.settings, label: context };
}
