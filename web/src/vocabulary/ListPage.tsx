import { useMemo } from "react";

import { Markdown } from "../controls/Markdown.tsx";
import { SwitchLine } from "../controls/Switch.tsx";
import type { AppRoute } from "../domain/addresses.ts";
import { pluralizeTerms } from "../domain/copyParts.ts";
import { blobBaseUrl } from "../domain/sources.ts";
import type { VocabDoc } from "../domain/types.ts";
import { parseVocabSections, type VocabSection } from "../domain/vocabSections.ts";
import { buildRelatedGraph, getRelatedVocabs } from "../domain/vocabulary.ts";
import { type App, useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { manifest } from "../library.ts";
import { ListRows } from "./ListRows.tsx";
import { chooseLists, otherListCopies } from "./listCopies.ts";

type ListRoute = Extract<AppRoute, { readonly kind: "vocab-list" }>;

const RELATED = buildRelatedGraph(manifest.vocabularies);

function findRelated(slug: string): readonly VocabDoc[] {
  const { sameDomain, crossDomain } = getRelatedVocabs(slug, manifest.vocabularies, RELATED);
  return [...sameDomain, ...crossDomain];
}

interface TermsProps {
  readonly sections: readonly VocabSection[];
  readonly ticked: ReadonlySet<string>;
  readonly onTick: (ids: readonly string[], isTicked: boolean) => void;
}

function Terms({ sections, ticked, onTick }: TermsProps) {
  return sections.map(({ id, title, items }) => {
    const ids = items.map((item) => item.id);
    const count = ids.filter((term) => ticked.has(term)).length;
    const isAll = count > 0 && count === ids.length;
    return (
      <section key={id} className="terms">
        <h2 id={id}>
          <label className="term">
            <input
              type="checkbox"
              checked={isAll}
              ref={(box) => {
                if (box) box.indeterminate = count > 0 && !isAll;
              }}
              onChange={() => onTick(ids, !isAll)}
            />
            {title}
          </label>
        </h2>
        {items.map((item) => (
          <label key={item.id} className="term">
            <input
              type="checkbox"
              checked={ticked.has(item.id)}
              onChange={(event) => onTick([item.id], event.target.checked)}
            />
            <span>
              <strong>{item.lead.replaceAll("`", "")}</strong>{" "}
              <span className="muted">{item.gloss.replaceAll("`", "")}</span>
            </span>
          </label>
        ))}
      </section>
    );
  });
}

interface ListBarProps {
  readonly doc: VocabDoc;
  readonly route: ListRoute;
  readonly ids: readonly string[];
  readonly total: number;
}

function takeTerms(app: App, { doc, route, ids, total }: ListBarProps) {
  const { slug } = doc;
  const { section: _place, ...page } = route;
  if (ids.length === 0) {
    const chosen = { slugs: [slug] };
    return {
      hint: total > 0 ? pluralizeTerms(total) : "",
      request: chooseLists(chosen),
      label: "Copy list",
      copyAs: otherListCopies(app, chosen, page),
    };
  }
  const terms = {
    kind: "terms",
    slug,
    ids,
    shape: "terms",
    termsOnly: false,
  } as const;
  return {
    hint: `${ids.length} of ${pluralizeTerms(total)}`,
    explanation: `Copy takes the ${pluralizeTerms(ids.length)} you ticked, not the whole list`,
    request: terms,
    label: `Copy ${pluralizeTerms(ids.length)}`,
    copyAs: otherListCopies(app, { slugs: [slug], terms: { [slug]: ids } }, page, {
      plain: { ...terms, termsOnly: true },
      checklist: { ...terms, shape: "checklist" },
    }),
  };
}

function ListBar(props: ListBarProps) {
  const app = useApp();
  const { doc, ids } = props;
  const on = app.lists.on.includes(doc.slug);
  return (
    <Bar name={doc.title} {...takeTerms(app, props)}>
      {ids.length > 0 ? (
        <button
          type="button"
          className="text-button"
          onClick={() => app.vocab.clearTickedTerms(doc.slug)}
        >
          Untick all
        </button>
      ) : null}
      <SwitchLine
        words="Include in prompts"
        on={on}
        onSwitch={() => app.lists.setOn([doc.slug], !on)}
      />
    </Bar>
  );
}

function Actions({ doc }: { readonly doc: VocabDoc }) {
  const { openWindow } = useApp();
  const { slug, path, isLocal } = doc;
  return (
    <>
      <button
        type="button"
        className="text-button"
        onClick={() =>
          openWindow({
            kind: "edit-list",
            ...(isLocal ? { slug } : { from: slug }),
          })
        }
      >
        {isLocal ? "Edit" : "Duplicate"}
      </button>
      {isLocal ? null : (
        <a
          className="text-button"
          href={`${blobBaseUrl(manifest, "main")}/${path}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          Source
        </a>
      )}
    </>
  );
}

/** One list. With ticks the main Copy takes only what is ticked. */
export function ListPage({ route }: { readonly route: ListRoute }) {
  const { vocab, lists } = useApp();
  const doc = vocab.allVocabs.find(({ slug }) => slug === route.slug);
  const content = doc?.content ?? "";
  const sections = useMemo(() => parseVocabSections(content), [content]);
  if (!doc) return null;
  const { slug, title, summary, path } = doc;
  const all = sections.flatMap(({ items }) => items.map(({ id }) => id));
  const ticked = new Set(lists.ticks[slug] ?? []);
  const ids = all.filter((id) => ticked.has(id));
  const related = findRelated(slug);
  return (
    <>
      <PageHead title={title} lead={summary} actions={<Actions doc={doc} />} />
      {sections.length > 0 ? (
        <Terms
          sections={sections}
          ticked={ticked}
          onTick={(changed, isTicked) =>
            lists.setTicks(
              slug,
              all.filter((id) => (changed.includes(id) ? isTicked : ticked.has(id))),
            )
          }
        />
      ) : (
        <Markdown content={content} path={path} headingOffset={1} />
      )}
      {related.length > 0 ? (
        <section className="list-group">
          <h2>Related lists</h2>
          <ListRows docs={related} />
        </section>
      ) : null}
      <ListBar doc={doc} route={route} ids={ids} total={all.length} />
    </>
  );
}
