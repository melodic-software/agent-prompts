import { type AppRoute, rulePathOf } from "../domain/addresses.ts";
import type { CopyRequest } from "../domain/copyChoice.ts";
import type { SearchHit } from "../domain/search.ts";
import type { VocabDoc } from "../domain/types.ts";
import { parseVocabSections } from "../domain/vocabSections.ts";
import { manifest } from "../library.ts";

const findList = (lists: readonly VocabDoc[], slug: string): VocabDoc | undefined =>
  lists.find((doc) => doc.slug === slug);

/** The page of a hit, at the passage that was found. Null for what stands in Settings. */
export function routeOf(
  { item, passages }: SearchHit,
  lists: readonly VocabDoc[],
): AppRoute | null {
  const { kind, id } = item;
  const section = item.section?.id ?? passages[0]?.section?.id ?? null;
  switch (kind) {
    case "prompt":
      return { kind: "prompt", slug: id };
    case "card":
      return { kind: "cards", card: id };
    case "own-rules":
      return { kind: "own-rules" };
    case "rule":
      return { kind: "rule", rulePath: rulePathOf(id), section };
    case "guide":
      return { kind: "guide", slug: id, section };
    case "vocabulary":
    case "section":
      return {
        kind: "vocab-list",
        domainSlug: findList(lists, id)?.domainSlug ?? "local",
        slug: id,
        section,
      };
    case "preset":
      return { kind: "vocab-preset", presetId: id };
    case "flow":
      return {
        kind: "vocab-flow",
        flowId: id,
        stage: section === null ? null : Number(section),
      };
    case "profile":
    case "setting":
      return null;
  }
}

const oneCard = (slug: string): CopyRequest => ({
  kind: "extras",
  task: "",
  lists: [],
  cards: [slug],
  ownRules: false,
});

const wholeLists = (slugs: readonly string[]): CopyRequest => ({
  kind: "lists",
  slugs,
  format: "terms",
});

function oneSection(
  lists: readonly VocabDoc[],
  slug: string,
  sectionId: string,
): CopyRequest | null {
  const sections = parseVocabSections(findList(lists, slug)?.content ?? "");
  const section = sections.find(({ id }) => id === sectionId);
  if (!section) return null;
  const ids = section.items.map(({ id }) => id);
  return { kind: "terms", slug, ids, shape: "section", termsOnly: false };
}

interface OwnThings {
  readonly allVocabs: readonly VocabDoc[];
  readonly allVocabPresets: readonly {
    readonly id: string;
    readonly slugs: readonly string[];
  }[];
}

/** What Copy on a hit takes: this one thing. A prompt takes the cards, lists and rules that are on with it. */
export function copyOf({ item }: SearchHit, own: OwnThings): CopyRequest | null {
  const { kind, id, section } = item;
  switch (kind) {
    case "prompt":
      return { from: "prompt-list", slug: id };
    case "card":
      return oneCard(id);
    case "own-rules":
      return { from: "extras", take: ["own-rules"] };
    case "rule":
      return { kind: "document", path: id };
    case "guide": {
      const guide = manifest.guides.find(({ slug }) => slug === id);
      return guide ? { kind: "document", path: guide.path } : null;
    }
    case "vocabulary":
      return wholeLists([id]);
    case "section":
      return section ? oneSection(own.allVocabs, id, section.id) : null;
    case "preset": {
      const preset = own.allVocabPresets.find((candidate) => candidate.id === id);
      return preset ? wholeLists(preset.slugs) : null;
    }
    default:
      return null;
  }
}
