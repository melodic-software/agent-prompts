import { useMemo } from "react";

import { CopyButton } from "../controls/CopyButton.tsx";
import { Markdown } from "../controls/Markdown.tsx";
import { SwitchLine } from "../controls/Switch.tsx";
import type { AppRoute } from "../domain/addresses.ts";
import type { TermsChoice } from "../domain/copyChoice.ts";
import { pluralizeTerms } from "../domain/copyParts.ts";
import { blobBaseUrl } from "../domain/sources.ts";
import type { VocabDoc } from "../domain/types.ts";
import { parseVocabSections, type VocabSection } from "../domain/vocabSections.ts";
import { buildRelatedGraph, getRelatedVocabs } from "../domain/vocabulary.ts";
import { type App, useApp } from "../frame/AppContext.tsx";
import { Bar } from "../frame/Bar.tsx";
import { PageHead } from "../frame/PageHead.tsx";
import { Learn, LearnHead } from "../learn/Learn.tsx";
import { type Learner, useLearner } from "../learn/useLearner.ts";
import { manifest } from "../library.ts";
import { Icon } from "../look/Icon.tsx";
import { domainLook } from "../look/look.ts";
import { outlineOf } from "../reading/outline.ts";
import { ListRows } from "./ListRows.tsx";
import { chooseLists, otherListCopies } from "./listCopies.ts";

type ListRoute = Extract<AppRoute, { readonly kind: "vocab-list" }>;

const RELATED = buildRelatedGraph(manifest.vocabularies);

function findRelated(slug: string): readonly VocabDoc[] {
  const { sameDomain, crossDomain } = getRelatedVocabs(slug, manifest.vocabularies, RELATED);
  return [...sameDomain, ...crossDomain];
}

const plain = (words: string): string => words.replaceAll("`", "");

interface SectionProps {
  readonly section: VocabSection;
  readonly ticked: ReadonlySet<string>;
  readonly onTick: (ids: readonly string[], isTicked: boolean) => void;
  readonly learner: Learner;
}

function SectionHead({ section, ticked, onTick, learner }: SectionProps) {
  const { id, title, items } = section;
  const ids = items.map((item) => item.id);
  const count = ids.filter((term) => ticked.has(term)).length;
  const isAll = count === ids.length;
  return (
    <header className="term-head">
      <h2 id={id}>
        <label>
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
      <CopyButton name={title} request={chooseTerms(learner.doc.slug, ids)} />
      <small>
        {items.length}
        <span className="unseen">{items.length === 1 ? " term" : " terms"}</span>
      </small>
      <Learn learner={learner} name={title} ids={ids} />
    </header>
  );
}

function Section(props: SectionProps) {
  const { section, ticked, onTick, learner } = props;
  return (
    <section className="term-panel">
      <SectionHead {...props} />
      <div className="term-rows">
        {section.items.map(({ id, lead, gloss }) => (
          <div key={id} className="term-row" data-on={ticked.has(id) || undefined}>
            <label>
              <input
                type="checkbox"
                checked={ticked.has(id)}
                onChange={(event) => onTick([id], event.target.checked)}
              />
              <span>
                <strong>{plain(lead)}</strong> {plain(gloss)}
              </span>
            </label>
            <Learn learner={learner} name={plain(lead)} ids={[id]} />
          </div>
        ))}
      </div>
    </section>
  );
}

const chooseTerms = (slug: string, ids: readonly string[]): TermsChoice => ({
  kind: "terms",
  slug,
  ids,
  format: "terms",
});

interface ListBarProps {
  readonly doc: VocabDoc;
  readonly route: ListRoute;
  readonly ids: readonly string[];
  readonly total: number;
}

function takeTerms(app: App, { doc, route, ids, total }: ListBarProps) {
  const { slug } = doc;
  const { section: _place, ...page } = route;
  if (ids.length === 0 || ids.length === total) {
    const chosen = { slugs: [slug] };
    return {
      hint: total > 0 ? `${pluralizeTerms(total)}, without explanations` : "",
      request: chooseLists(chosen),
      label: "Copy list",
      copyAs: otherListCopies(app, chosen, page),
    };
  }
  const terms = chooseTerms(slug, ids);
  return {
    hint: `${ids.length} of ${pluralizeTerms(total)}, without explanations`,
    explanation: `Copy takes the ${pluralizeTerms(ids.length)} you ticked, not the whole list`,
    request: terms,
    label: `Copy ${pluralizeTerms(ids.length)}`,
    copyAs: otherListCopies(app, { slugs: [slug], terms: { [slug]: ids } }, page, terms),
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
    <span className="list-actions">
      <button
        type="button"
        className="text-button"
        onClick={() => openWindow({ kind: "edit-list", ...(isLocal ? { slug } : { from: slug }) })}
      >
        <Icon name={isLocal ? "pen" : "duplicate"} />
        {isLocal ? "Edit" : "Edit a copy"}
      </button>
      {isLocal ? null : (
        <a
          className="text-button"
          href={`${blobBaseUrl(manifest, "main")}/${path}`}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon name="external" />
          Source
        </a>
      )}
    </span>
  );
}

function PlainText({ doc }: { readonly doc: VocabDoc }) {
  const { title, path, content } = doc;
  const { headingOffset, repeatsTitle } = useMemo(
    () => outlineOf(content, title),
    [content, title],
  );
  return (
    <Markdown
      content={content}
      path={path}
      headingOffset={headingOffset}
      skipTitle={repeatsTitle}
    />
  );
}

interface OneListProps {
  readonly doc: VocabDoc;
  readonly route: ListRoute;
}

function OneList({ doc, route }: OneListProps) {
  const { lists } = useApp();
  const learner = useLearner(doc);
  const { slug, title, summary, content, domainSlug } = doc;
  const sections = useMemo(() => parseVocabSections(content), [content]);
  const all = sections.flatMap(({ items }) => items.map(({ id }) => id));
  const ticked = new Set(lists.ticks[slug] ?? []);
  const ids = all.filter((id) => ticked.has(id));
  const related = findRelated(slug);
  const { hue } = domainLook(domainSlug);
  const tick = (changed: readonly string[], isTicked: boolean) =>
    lists.setTicks(
      slug,
      all.filter((id) => (changed.includes(id) ? isTicked : ticked.has(id))),
    );
  return (
    <>
      <PageHead
        title={title}
        lead={summary}
        actions={
          <>
            {sections.length > 0 ? <LearnHead learner={learner} name={title} /> : null}
            <Actions doc={doc} />
          </>
        }
      />
      {sections.length > 0 ? (
        <div className="term-map" data-hue={hue}>
          {sections.map((section) => (
            <Section
              key={section.id}
              section={section}
              ticked={ticked}
              onTick={tick}
              learner={learner}
            />
          ))}
        </div>
      ) : (
        <div className="term-panel term-text" data-hue={hue}>
          <PlainText doc={doc} />
        </div>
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

export function ListPage({ route }: { readonly route: ListRoute }) {
  const { allVocabs } = useApp().vocab;
  const doc = allVocabs.find(({ slug }) => slug === route.slug);
  return doc ? <OneList doc={doc} route={route} /> : null;
}
