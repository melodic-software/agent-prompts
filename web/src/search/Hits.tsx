import { useDeferredValue, useMemo } from "react";

import type { SearchHit as Hit } from "../domain/search.ts";
import {
  indexLibrary,
  indexOwnItems,
  indexSettings,
  type SearchIndex,
  type SearchKind,
} from "../domain/searchIndex.ts";
import { findTerms, type Term } from "../domain/termLibrary.ts";
import { useApp } from "../frame/AppContext.tsx";
import { manifest } from "../library.ts";
import { type GroupedHits, groupHits, keyOfHit } from "./groupHits.ts";
import { HitGroup } from "./HitGroup.tsx";
import { KIND_SIGNS } from "./hitLooks.ts";
import { SearchHit } from "./SearchHit.tsx";
import { SearchPreview } from "./SearchPreview.tsx";
import { SETTING_ENTRIES } from "./settingEntries.ts";
import { TermGroup, termsInGroup } from "./TermGroup.tsx";
import { keyOfTerm, TermPreview } from "./TermHit.tsx";
import { useTermLibrary } from "./useTermLibrary.ts";

let libraryIndex: SearchIndex | null = null;
function indexOnce(): SearchIndex {
  libraryIndex ??= [...indexLibrary(manifest), ...indexSettings(SETTING_ENTRIES)];
  return libraryIndex;
}

function useIndex(): SearchIndex {
  const { allPrompts, vocab, cards, universalProfile, customProfiles } = useApp();
  const { localVocabs, customVocabPresets } = vocab;
  const { temporaryRules } = cards;
  return useMemo(
    () => [
      ...indexOwnItems(
        {
          localPrompts: allPrompts.filter(({ isLocal }) => isLocal),
          localVocabs,
          customVocabPresets,
          temporaryRules,
          universalProfile,
          customProfiles,
        },
        manifest,
      ),
      ...indexOnce(),
    ],
    [allPrompts, localVocabs, customVocabPresets, temporaryRules, universalProfile, customProfiles],
  );
}

const MANY_TERMS = 30;

function useTerms(query: string) {
  const library = useTermLibrary();
  return useMemo(() => {
    if (typeof library === "string") return { state: library, terms: [] };
    return { state: "ready", terms: findTerms(library, query, MANY_TERMS) };
  }, [library, query]);
}

export function describeHits({
  found: { total, groups },
  fitting: { state, terms },
}: Shown): string {
  if (total > 0) return `${total} hit${total === 1 ? "" : "s"}`;
  if (terms.length > 0) return "Terms that fit these words:";
  if (state === "loading") return "Loading the terms…";
  return groups.length > 0
    ? "Nothing has all these words. Nearest:"
    : "Nothing on this page has these words.";
}

interface ResultsProps {
  readonly found: GroupedHits;
  readonly query: string;
  readonly marked: string | undefined;
  readonly open: readonly SearchKind[];
  readonly onMark: (key: string) => void;
  readonly onOpen: (open: readonly SearchKind[]) => void;
}

function Results({ found, query, marked, open, onMark, onOpen }: ResultsProps) {
  return found.groups.map(({ kind, hits, total }) => {
    const { look, title } = KIND_SIGNS[kind];
    const isOpen = open.includes(kind);
    return (
      <HitGroup
        key={kind}
        look={look}
        title={title}
        count={total}
        tools={
          isOpen || total > hits.length ? (
            <button
              type="button"
              className="quiet-button"
              aria-expanded={isOpen}
              aria-label={`Show all ${title.toLowerCase()}`}
              onClick={() => onOpen(isOpen ? open.filter((k) => k !== kind) : [...open, kind])}
            >
              {isOpen ? "Show fewer" : "Show all"}
            </button>
          ) : null
        }
      >
        {hits.map((hit) => {
          const key = keyOfHit(hit);
          return (
            <SearchHit
              key={key}
              hit={hit}
              query={query}
              isMarked={key === marked}
              onMark={() => onMark(key)}
            />
          );
        })}
      </HitGroup>
    );
  });
}

export interface Shown {
  readonly found: GroupedHits;
  readonly fitting: ReturnType<typeof useTerms>;
  readonly hits: readonly Hit[];
  readonly terms: readonly Term[];
  readonly isNamed: boolean;
  readonly keys: readonly string[];
}

export interface OpenGroups {
  readonly library: readonly SearchKind[];
  readonly terms: boolean;
}

export const ALL_CLOSED: OpenGroups = { library: [], terms: false };

const inOrder = <T,>(isNamed: boolean, terms: T, library: T): readonly T[] =>
  isNamed ? [library, terms] : [terms, library];

export function useShown(query: string, open: OpenGroups): Shown {
  const index = useIndex();
  const found = useMemo(() => groupHits(index, query, open.library), [index, query, open.library]);
  const fitting = useTerms(query);
  const hits = found.groups.flatMap((group) => group.hits);
  const terms = termsInGroup(fitting.terms, open.terms);
  const isNamed = found.total > 0 && hits[0]?.passageCount === 0;
  const keys = inOrder(isNamed, terms.map(keyOfTerm), hits.map(keyOfHit)).flat();
  return { found, fitting, hits, terms, isNamed, keys };
}

interface HitsProps {
  readonly shown: Shown;
  readonly query: string;
  readonly marked: string | undefined;
  readonly open: OpenGroups;
  readonly onMark: (key: string) => void;
  readonly onOpen: (open: OpenGroups) => void;
}

export function Hits({ shown, open, onOpen, ...marks }: HitsProps) {
  return inOrder(
    shown.isNamed,
    shown.fitting.state === "failed" ? (
      <p key="terms" className="search-said" role="alert">
        The terms could not be loaded. Open the search again to retry.
      </p>
    ) : (
      <TermGroup
        key="terms"
        {...marks}
        terms={shown.fitting.terms}
        isOpen={open.terms}
        onOpen={(terms) => onOpen({ ...open, terms })}
      />
    ),
    <Results
      key="library"
      {...marks}
      found={shown.found}
      open={open.library}
      onOpen={(library) => onOpen({ ...open, library })}
    />,
  );
}

export function Preview({ shown, marked }: Pick<HitsProps, "shown" | "marked">) {
  const hit = useDeferredValue(shown.hits.find((candidate) => keyOfHit(candidate) === marked));
  const term = useDeferredValue(shown.terms.find((candidate) => keyOfTerm(candidate) === marked));
  if (term) return <TermPreview term={term} />;
  return hit ? <SearchPreview hit={hit} /> : null;
}
