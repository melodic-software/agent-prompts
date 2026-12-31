import { type AppRoute, rulePathOf } from "./addresses.ts";
import { searchWords } from "./filter.ts";
import { KINDS_OF_MISSING, type MissingThing, type ParsedAddress, type Shelf } from "./routing.ts";
import { findNearest, search } from "./search.ts";
import { indexLibrary, indexOwnPages, type SearchItem } from "./searchIndex.ts";

/** A line at the top of a page about the address that led to it. */
export interface PlaceNotice {
  readonly text: string;
  /** The word that a search for it begins with; null where the page is what was asked for. */
  readonly search: string | null;
}

const SAME_BEGINNING = 4;

function sharesWord(asked: readonly string[], item: SearchItem): boolean {
  const words = searchWords(`${item.name} ${item.id}`);
  return asked.some((word) =>
    words.some((other) =>
      word.length < SAME_BEGINNING
        ? word === other
        : other.startsWith(word.slice(0, SAME_BEGINNING)),
    ),
  );
}

function routeOf({ kind, id }: SearchItem, { manifest, localVocabs }: Shelf): AppRoute | null {
  switch (kind) {
    case "prompt":
      return { kind: "prompt", slug: id };
    case "card":
      return { kind: "cards", card: id };
    case "guide":
      return { kind: "guide", slug: id };
    case "preset":
      return { kind: "vocab-preset", presetId: id };
    case "flow":
      return { kind: "vocab-flow", flowId: id };
    case "rule": {
      const doc = manifest.rulesDocs.find((rule) => rule.id === id);
      return doc ? { kind: "rule", rulePath: rulePathOf(doc.path) } : null;
    }
    case "vocabulary": {
      const doc = [...manifest.vocabularies, ...localVocabs].find(({ slug }) => slug === id);
      return doc ? { kind: "vocab-list", domainSlug: doc.domainSlug, slug: id } : null;
    }
    default:
      return null;
  }
}

function findNearestRoute({ what, name }: MissingThing, shelf: Shelf): AppRoute | null {
  const kinds = KINDS_OF_MISSING[what];
  if (kinds.length === 0) return null;
  const index = [...indexLibrary(shelf.manifest), ...indexOwnPages(shelf, shelf.manifest)];
  const query = name.replaceAll(/[/_-]+/g, " ");
  const hits = [
    ...search(index, query, { kinds, limit: 1 }).hits,
    ...findNearest(index, query, kinds),
  ];
  const asked = searchWords(query);
  const nearest = hits.find(({ item }) => sharesWord(asked, item));
  return nearest ? routeOf(nearest.item, shelf) : null;
}

const listNames = (names: readonly string[]): string => names.map((name) => `“${name}”`).join(", ");

/** The page to show for an address, and what to say when it is not the one that was asked for. */
export function choosePlace(
  { route, missing, switchesOn, unknown }: ParsedAddress,
  shelf: Shelf,
): { readonly route: AppRoute; readonly notice: PlaceNotice | null } {
  if (missing) {
    const nearest = findNearestRoute(missing, shelf);
    const text = `There is no ${missing.what} “${missing.name}”.`;
    return nearest
      ? {
          route: nearest,
          notice: { text: `${text} This is the nearest one.`, search: null },
        }
      : { route, notice: { text, search: missing.name } };
  }
  if (unknown.length === 0) return { route, notice: null };
  const kind = (switchesOn?.kind ?? (route.kind === "cards" ? "cards" : "lists")).slice(0, -1);
  const what =
    unknown.length === 1 ? `a ${kind} that does not exist` : `${kind}s that do not exist`;
  return {
    route,
    notice: {
      text: `The link names ${what}: ${listNames(unknown)}.`,
      search: null,
    },
  };
}

/** The name of a page for the title of the window. */
export function nameOfPage(route: AppRoute, shelf: Shelf): string {
  const { manifest, localPrompts, localVocabs, customVocabPresets } = shelf;
  switch (route.kind) {
    case "prompt":
      return (
        [...manifest.prompts, ...localPrompts].find(({ slug }) => slug === route.slug)?.title ??
        "General session"
      );
    case "cards":
      return manifest.cards.find(({ slug }) => slug === route.card)?.title ?? "Cards";
    case "own-rules":
      return "Your rules";
    case "rule":
      return (
        manifest.rulesDocs.find(({ path }) => rulePathOf(path) === rulePathOf(route.rulePath))
          ?.title ?? "Rules"
      );
    case "guide":
      return manifest.guides.find(({ slug }) => slug === route.slug)?.title ?? "Guides";
    case "vocab-lists":
      return "Vocabulary";
    case "vocab-domain":
      return manifest.vocabDomains.find(({ slug }) => slug === route.domainSlug)?.title ?? "Domain";
    case "vocab-list":
      return (
        [...manifest.vocabularies, ...localVocabs].find(({ slug }) => slug === route.slug)?.title ??
        "List"
      );
    case "vocab-presets":
      return "Presets";
    case "vocab-preset":
      return (
        [...manifest.vocabPresets, ...customVocabPresets].find(({ id }) => id === route.presetId)
          ?.name ?? "Preset"
      );
    case "vocab-flows":
      return "Flows";
    case "vocab-flow":
      return manifest.vocabFlows.find(({ id }) => id === route.flowId)?.name ?? "Flow";
  }
}
