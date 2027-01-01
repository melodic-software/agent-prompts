import { type AppRoute, rulePathOf } from "./addresses.ts";
import { searchWords } from "./filter.ts";
import { KINDS_OF_MISSING, type MissingThing, type ParsedAddress, type Shelf } from "./routing.ts";
import { indexLibrary, indexOwnPages, type SearchItem } from "./searchIndex.ts";

export interface PlaceNotice {
  readonly text: string;
  readonly search: string | null;
}

const SAME_BEGINNING = 4;

function countSameBeginning(a: string, b: string): number {
  let same = 0;
  while (same < a.length && a[same] === b[same]) same += 1;
  return same >= SAME_BEGINNING || a === b ? same : 0;
}

function rateLikeness(asked: readonly string[], { name, id }: SearchItem): number {
  const words = searchWords(`${name} ${id}`);
  return asked.reduce(
    (sum, word) => sum + Math.max(0, ...words.map((other) => countSameBeginning(word, other))),
    0,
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
  const asked = searchWords(name.replaceAll(/[/_-]+/g, " "));
  const [nearest] = index
    .filter(({ kind }) => kinds.includes(kind))
    .map((item) => ({ item, likeness: rateLikeness(asked, item) }))
    .filter(({ likeness }) => likeness > 0)
    .sort((a, b) => b.likeness - a.likeness);
  return nearest ? routeOf(nearest.item, shelf) : null;
}

const listNames = (names: readonly string[]): string => names.map((name) => `“${name}”`).join(", ");

interface ChosenPlace {
  readonly route: AppRoute;
  readonly notice: PlaceNotice | null;
}

function describeLeft(slugs: readonly string[], { manifest }: Shelf): string {
  const names = manifest.cards.flatMap(({ slug, title }) => (slugs.includes(slug) ? [title] : []));
  const them = names.length === 1 ? "it" : "them";
  return `A link cannot switch on ${listNames(names)}, because with ${them} the agent may merge without asking. You can switch ${them} on here.`;
}

export function choosePlace(asked: ParsedAddress, shelf: Shelf): ChosenPlace {
  const chosen = chooseNamedPlace(asked, shelf);
  const [card] = asked.leftToPerson;
  if (card === undefined) return chosen;
  const text = [chosen.notice?.text, describeLeft(asked.leftToPerson, shelf)]
    .filter(Boolean)
    .join(" ");
  return { route: { kind: "cards", card }, notice: { text, search: null } };
}

function chooseNamedPlace(
  { route, missing, switchesOn, unknown }: ParsedAddress,
  shelf: Shelf,
): ChosenPlace {
  if (missing) {
    const nearest = findNearestRoute(missing, shelf);
    const text = `There is no ${missing.what} “${missing.name}”.`;
    return nearest
      ? { route: nearest, notice: { text: `${text} This is the nearest one.`, search: null } }
      : { route, notice: { text, search: missing.name } };
  }
  if (unknown.length === 0) return { route, notice: null };
  const kind = (switchesOn?.kind ?? (route.kind === "cards" ? "cards" : "lists")).slice(0, -1);
  const what =
    unknown.length === 1 ? `a ${kind} that does not exist` : `${kind}s that do not exist`;
  return {
    route,
    notice: { text: `The link names ${what}: ${listNames(unknown)}.`, search: null },
  };
}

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
