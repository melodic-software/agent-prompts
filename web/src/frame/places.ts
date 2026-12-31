import { type AppRoute, rulePathOf, type Tab } from "../domain/addresses.ts";
import type { VocabDomain } from "../domain/types.ts";
import { manifest } from "../library.ts";
import { categoryLook, domainLook, familyLook, KIND, type Look, textLook } from "../look/look.ts";

/** One layer around a page: a step up. */
export interface Layer {
  readonly label: string;
  readonly route: AppRoute;
  readonly look: Look;
  /** Colors of what is inside, for a layer without a color of its own. */
  readonly hues?: readonly string[];
}

export interface Place {
  readonly look: Look;
  readonly path: readonly Layer[];
}

export const TAB_LOOKS: Readonly<Record<Tab, Look>> = {
  prompts: KIND.prompts,
  cards: KIND.cards,
  vocabulary: KIND.vocabulary,
  reading: KIND.rules,
};

const VOCABULARY: Layer = {
  label: "Vocabulary",
  route: { kind: "vocab-lists" },
  look: KIND.vocabulary,
};
const READING: Layer = {
  label: "Rules and guides",
  route: { kind: "own-rules" },
  look: KIND.rules,
};

export const SIGN = {
  presets: { hue: KIND.vocabulary.hue, icon: "layers" },
  flows: { hue: KIND.vocabulary.hue, icon: "flow" },
} as const satisfies Record<string, Look>;

const domainOf = (slug: string | null | undefined): VocabDomain | undefined =>
  manifest.vocabDomains.find((domain) => domain.slug === slug);

function aroundDomain({ family, familySlug }: VocabDomain): readonly Layer[] {
  return [
    VOCABULARY,
    {
      label: family,
      route: { kind: "vocab-lists", filter: { family: familySlug } },
      look: familyLook(familySlug),
      hues: manifest.vocabDomains
        .filter((domain) => domain.familySlug === familySlug)
        .map(({ slug }) => domainLook(slug).hue),
    },
  ];
}

function aroundList(domainSlug: string): readonly Layer[] {
  const domain = domainOf(domainSlug);
  if (!domain) return [VOCABULARY];
  return [
    ...aroundDomain(domain),
    {
      label: domain.title,
      route: { kind: "vocab-domain", domainSlug },
      look: domainLook(domainSlug),
    },
  ];
}

function groupPlace(sign: Look, label: string, route: AppRoute): Place {
  return { look: sign, path: [VOCABULARY, { label, route, look: sign }] };
}

function vocabularyPlace(route: AppRoute): Place {
  switch (route.kind) {
    case "vocab-domain": {
      const domain = domainOf(route.domainSlug);
      return {
        look: domainLook(route.domainSlug),
        path: domain ? aroundDomain(domain) : [VOCABULARY],
      };
    }
    case "vocab-list":
      return { look: domainLook(route.domainSlug), path: aroundList(route.domainSlug) };
    case "vocab-presets":
      return { look: SIGN.presets, path: [VOCABULARY] };
    case "vocab-preset":
      return groupPlace(SIGN.presets, "Presets", { kind: "vocab-presets" });
    case "vocab-flows":
      return { look: SIGN.flows, path: [VOCABULARY] };
    case "vocab-flow":
      return groupPlace(SIGN.flows, "Flows", { kind: "vocab-flows" });
    default:
      return { look: KIND.vocabulary, path: [] };
  }
}

/** The color and icon of an address, and the layers around it, the outermost first. */
export function placeOf(route: AppRoute): Place {
  switch (route.kind) {
    case "prompt": {
      const category = manifest.prompts.find(({ slug }) => slug === route.slug)?.category;
      return { look: category ? categoryLook(category) : KIND.prompts, path: [] };
    }
    case "cards":
      return { look: KIND.cards, path: [] };
    case "own-rules":
      return { look: KIND.own, path: [] };
    case "rule": {
      const group = manifest.rulesDocs.find(
        ({ path }) => rulePathOf(path) === route.rulePath,
      )?.group;
      return { look: group ? textLook(group) : KIND.rules, path: [READING] };
    }
    case "guide":
      return { look: textLook("Guides"), path: [READING] };
    default:
      return vocabularyPlace(route);
  }
}
