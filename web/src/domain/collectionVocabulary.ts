import type { ListFilter } from "./addresses.ts";
import type { CollectionDescription, Field, Order } from "./collectionDescription.ts";
import type { ChosenFilters } from "./collectionView.ts";
import type { VocabDoc, VocabDomain, VocabPreset } from "./types.ts";
import { resolveVocabDocs } from "./vocabulary.ts";

/** The place of everything that the person made, as in the addresses. */
export const OWN = "local";
const ACROSS_DOMAINS = "across";

const LIMITS = { glance: 10, window: 25 } as const;

const byName = <T>(nameOf: (entry: T) => string): readonly [first: Order<T>, turned: Order<T>] => [
  { id: "name", label: "A to Z", by: nameOf },
  { id: "-name", label: "Z to A", by: nameOf, isDescending: true },
];

type Domains = readonly VocabDomain[];

const titleOf = ({ title }: VocabDoc): string => title;

/** All lists: the families, in them their domains, and in these the lists. */
export function describeLists(domains: Domains): CollectionDescription<VocabDoc> {
  const families = new Map(domains.map(({ family, familySlug }) => [familySlug, family]));
  const titles = new Map(domains.map(({ slug, title }) => [slug, title]));
  const nameIn = (names: ReadonlyMap<string, string>) => (id: string) =>
    id === OWN ? "Your lists" : (names.get(id) ?? id);
  const family: Field<VocabDoc> = {
    id: "family",
    label: "Family",
    valuesOf: ({ familySlug, isLocal }) => [isLocal ? OWN : familySlug],
    nameValue: nameIn(families),
    first: [OWN],
    isAddressOnly: true,
  };
  const domain: Field<VocabDoc> = {
    id: "domain",
    label: "Domain",
    valuesOf: ({ domainSlug, isLocal }) => [isLocal ? OWN : domainSlug],
    nameValue: nameIn(titles),
    first: [OWN],
    outer: family,
  };
  return {
    noun: { one: "list", many: "lists" },
    nameOf: titleOf,
    textsOf: ({ slug, domain: subject, subGroup, summary, content }) => [
      slug,
      subject,
      subGroup,
      summary,
      content,
    ],
    orders: [
      ...byName(titleOf),
      {
        id: "-terms",
        label: "Most terms",
        by: ({ termCount }) => termCount,
        isDescending: true,
        noteOf: ({ termCount }) => String(termCount),
      },
      {
        id: "-changed",
        label: "Last changed",
        by: ({ updatedAt }) => updatedAt,
        isDescending: true,
        noteOf: ({ updatedAt }) => updatedAt,
      },
    ],
    filters: [
      domain,
      { id: "scope", label: "Scope", valuesOf: ({ scope }) => scope },
      family,
      {
        id: "universal",
        label: "Universal",
        valuesOf: ({ scope }) => (scope.includes("Universal") ? ["1"] : []),
        nameValue: () => "Universal",
        isAddressOnly: true,
      },
    ],
    groups: [domain],
    isGrouped: true,
    limits: LIMITS,
    pageSize: 250,
  };
}

/** What an address asks for, as filters of the lists. */
export const filtersOf = (filter: ListFilter | null | undefined): ChosenFilters =>
  Object.fromEntries(
    Object.entries(filter ?? {}).map(([id, value]) => [id, [value === true ? "1" : value]]),
  );

/** The address of the lists that are shown, for a link to them. */
export function toListFilter(filters: ChosenFilters): ListFilter | null {
  const { domain, scope, family, universal } = filters;
  const filter: ListFilter = {
    ...(scope?.[0] ? { scope: scope[0] } : {}),
    ...(domain?.[0] && domain[0] !== OWN ? { domain: domain[0] } : {}),
    ...(family?.[0] ? { family: family[0] } : {}),
    ...(universal?.[0] ? { universal: true } : {}),
  };
  return Object.keys(filter).length > 0 ? filter : null;
}

/** A preset with its lists, because the lists say to which domains it belongs. */
export interface PresetEntry {
  readonly preset: VocabPreset;
  readonly lists: readonly VocabDoc[];
}

export const toPresetEntries = (
  presets: readonly VocabPreset[],
  docs: readonly VocabDoc[],
): readonly PresetEntry[] =>
  presets.map((preset) => ({ preset, lists: resolveVocabDocs(docs, preset.slugs) }));

const presetNameOf = ({ preset }: PresetEntry): string => preset.name;

export function describePresets(domains: Domains): CollectionDescription<PresetEntry> {
  const names = new Map([
    [OWN, "Yours"],
    [ACROSS_DOMAINS, "Across domains"],
    ...domains.map(({ slug, title }) => [slug, title] as const),
  ]);
  const domain: Field<PresetEntry> = {
    id: "domain",
    label: "Domain",
    valuesOf: ({ preset: { isCustom, domainSlug }, lists }) => [
      ...new Set([
        isCustom ? OWN : (domainSlug ?? ACROSS_DOMAINS),
        ...lists.filter(({ isLocal }) => !isLocal).map((doc) => doc.domainSlug),
      ]),
    ],
    nameValue: (id) => names.get(id) ?? id,
    first: [OWN, ACROSS_DOMAINS],
  };
  return {
    noun: { one: "preset", many: "presets" },
    nameOf: presetNameOf,
    textsOf: ({ preset, lists }) => [
      preset.summary,
      ...lists.map(({ title }) => title),
      ...domain.valuesOf({ preset, lists }).map((id) => names.get(id) ?? id),
    ],
    orders: [
      ...byName(presetNameOf),
      { id: "-lists", label: "Most lists", by: ({ lists }) => lists.length, isDescending: true },
    ],
    filters: [domain],
    groups: [domain],
    limits: LIMITS,
    pageSize: 100,
  };
}
