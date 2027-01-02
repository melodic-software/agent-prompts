import { ScrollArea } from "../controls/ScrollArea.tsx";
import type { AppRoute } from "../domain/addresses.ts";
import type { Term } from "../domain/termLibrary.ts";
import { parseVocabSections } from "../domain/vocabSections.ts";
import { useApp } from "../frame/AppContext.tsx";
import { Icon } from "../look/Icon.tsx";
import { domainLook } from "../look/look.ts";
import { HitRow, type MarkProps } from "./HitRow.tsx";
import { useTermDetails } from "./useTermLibrary.ts";

export const keyOfTerm = ({ term, list, section }: Term): string =>
  ["term", list, section, term].join(" ");

function usePlace({ list, section }: Term) {
  const { allVocabs } = useApp().vocab;
  const doc = allVocabs.find(({ slug }) => slug === list);
  const domainSlug = doc?.domainSlug ?? "";
  const route: AppRoute = { kind: "vocab-list", domainSlug, slug: list, section };
  return { doc, route, look: domainLook(domainSlug), title: doc?.title ?? list };
}

export function TermHit({ term, ...mark }: MarkProps & { readonly term: Term }) {
  const { look, title, route } = usePlace(term);
  return (
    <HitRow
      {...mark}
      look={look}
      name={term.term}
      place={title}
      opens={route}
      copy={{ kind: "term", name: term.term }}
    >
      {term.meaning}
    </HitRow>
  );
}

function Details({ term }: { readonly term: Term }) {
  const details = useTermDetails(term);
  if (details === "loading")
    return <p className="muted">Loading the definition and the sources…</p>;
  if (details === "failed") {
    return (
      <p className="muted">
        The definition and the sources could not be loaded. Reload the page to try again.
      </p>
    );
  }
  const { definition, sources, credit } = details;
  return (
    <>
      <p>{definition}</p>
      <h4>Confirmed by</h4>
      <ul>
        {sources.map(({ title, url }) => (
          <li key={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              {title}
            </a>{" "}
            <span className="muted">{new URL(url).hostname.replace(/^www\./, "")}</span>
          </li>
        ))}
      </ul>
      {credit ? (
        <p className="muted small">
          With ideas from{" "}
          <a href="https://mechanicsatlas.app/" target="_blank" rel="noopener noreferrer">
            Mechanics Atlas
          </a>{" "}
          by Mario Savovski (CC BY 4.0)
        </p>
      ) : null}
    </>
  );
}

export function TermPreview({ term }: { readonly term: Term }) {
  const { doc, look, title } = usePlace(term);
  const section = parseVocabSections(doc?.content ?? "").find(({ id }) => id === term.section);
  return (
    <aside className="search-preview" aria-label="Preview" data-hue={look.hue}>
      <header>
        <span className="hit-sign">
          <Icon name={look.icon} />
        </span>
        <h3>{term.term}</h3>
        <p>{[title, section?.title].filter(Boolean).join(" · ")}</p>
      </header>
      <ScrollArea key={keyOfTerm(term)}>
        <p className="search-summary">{term.meaning}</p>
        {term.aka.length > 0 ? <p>Also called: {term.aka.join(", ")}</p> : null}
        <Details term={term} />
      </ScrollArea>
    </aside>
  );
}
