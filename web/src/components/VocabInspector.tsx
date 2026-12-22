import { useMemo, useState } from "react";

import type {
  DocLinkTarget,
  RenderView,
  VocabDoc,
  VocabDomain,
  VocabInspectContext,
  VocabViewMode,
} from "../domain/types.ts";
import {
  estimateVocabTokens,
  extractVocabBody,
  getRelatedVocabs,
  getVocabFamilyKey,
  resolveInspectorNavigation,
} from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView } from "./MarkdownContent.tsx";

const RELATED_PREVIEW_CAP = 6;

interface VocabInspectorProps {
  readonly doc: VocabDoc;
  readonly domain: VocabDomain | null;
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
  readonly inspectContext: VocabInspectContext | null;
  readonly vocabMode: VocabViewMode;
  readonly activeDomain: VocabDomain | null;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly renderView: RenderView;
  readonly rawBase: string;
  readonly blobBase: string;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly onBackToResults: () => void;
  readonly onBackToDomains: () => void;
  readonly onDrillDomain: (domainSlug: string, subGroup?: string) => void;
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
  readonly onAttachSingle: (slug: string) => void;
  readonly onEditLocalVocab: (doc: VocabDoc) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyUrl: (url: string) => void;
}

interface RelatedItemRowProps {
  readonly item: VocabDoc;
  readonly familyKey: string;
  readonly selected: boolean;
  readonly onInspect: (slug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
}

function RelatedItemRow(props: RelatedItemRowProps) {
  const { item, familyKey, selected, onInspect, onToggleSelect } = props;
  return (
    <div className="related-item" data-family={familyKey}>
      <div className="related-item-info">
        <button type="button" className="related-item-title" onClick={() => onInspect(item.slug)}>
          {item.title}
        </button>
        <span className="related-item-meta">
          {item.domain} · {item.subGroup}
        </span>
      </div>
      <button
        type="button"
        className={`vocab-select-toggle related-toggle ${selected ? "selected" : ""}`}
        aria-pressed={selected}
        aria-label={selected ? `Remove ${item.title} from selection` : `Add ${item.title}`}
        onClick={() => onToggleSelect(item.slug)}
      >
        {selected ? "✓" : "+"}
      </button>
    </div>
  );
}

interface RelatedAsidePanelProps {
  readonly title: string;
  readonly emptyLabel: string;
  readonly items: readonly VocabDoc[];
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly onInspect: (slug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
}

function RelatedAsidePanel(props: RelatedAsidePanelProps) {
  const { title, emptyLabel, items, domainBySlug, selectedVocabSet, onInspect, onToggleSelect } =
    props;
  const [expanded, setExpanded] = useState(false);
  const needsCap = items.length > RELATED_PREVIEW_CAP;
  const visibleItems = expanded || !needsCap ? items : items.slice(0, RELATED_PREVIEW_CAP);

  return (
    <div className="aside-panel">
      <h3>
        {title} ({items.length})
      </h3>
      {visibleItems.length > 0 ? (
        <>
          {visibleItems.map((item) => (
            <RelatedItemRow
              key={item.slug}
              item={item}
              familyKey={getVocabFamilyKey(item, domainBySlug)}
              selected={selectedVocabSet.has(item.slug)}
              onInspect={onInspect}
              onToggleSelect={onToggleSelect}
            />
          ))}
          {needsCap ? (
            <button
              type="button"
              className="btn btn-quiet btn-sm aside-expand-btn"
              onClick={() => setExpanded((v) => !v)}
            >
              {expanded ? "Show fewer" : `Show all ${items.length}`}
            </button>
          ) : null}
        </>
      ) : (
        <span className="vocab-mono-meta">{emptyLabel}</span>
      )}
    </div>
  );
}

export function VocabInspector(props: VocabInspectorProps) {
  const {
    doc,
    domain,
    allVocabs,
    vocabBySlug,
    domainBySlug,
    inspectContext,
    vocabMode,
    activeDomain,
    selectedVocabSet,
    relatedGraph,
    renderView,
    rawBase,
    blobBase,
    docsByPath,
    onBackToResults,
    onBackToDomains,
    onDrillDomain,
    onInspect,
    onToggleSelect,
    onCopySingle,
    onAttachSingle,
    onEditLocalVocab,
    onRenderViewChange,
    onCopyUrl,
  } = props;

  const familyKey = getVocabFamilyKey(doc, domainBySlug);
  const selected = selectedVocabSet.has(doc.slug);
  const estTokens = useMemo(() => estimateVocabTokens([doc]), [doc]);

  const { sameDomain, crossDomain } = useMemo(
    () => getRelatedVocabs(doc.slug, allVocabs, relatedGraph, vocabBySlug),
    [doc.slug, allVocabs, relatedGraph, vocabBySlug],
  );

  const navState = useMemo(
    () =>
      resolveInspectorNavigation({
        doc,
        domain,
        allVocabs,
        vocabBySlug,
        inspectContext,
        vocabMode,
        activeDomain,
      }),
    [doc, domain, allVocabs, vocabBySlug, inspectContext, vocabMode, activeDomain],
  );

  const { prevDoc, nextDoc, backLabel } = navState;

  return (
    <div className="vocab-inspector">
      <div className="inspector-nav-bar">
        <nav className="vocab-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" className="btn btn-sm btn-subtle" onClick={onBackToResults}>
            ← Back to {backLabel}
          </button>
          <span className="crumb-sep" aria-hidden="true">
            |
          </span>
          <button type="button" className="crumb-btn" onClick={onBackToDomains}>
            All Domains
          </button>
          {domain ? (
            <>
              <span className="crumb-sep" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                className="crumb-btn"
                onClick={() => onDrillDomain(domain.slug)}
              >
                {domain.title}
              </button>
              <span className="crumb-sep" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                className="crumb-btn"
                onClick={() => onDrillDomain(domain.slug, doc.subGroup)}
              >
                {doc.subGroup}
              </button>
            </>
          ) : null}
          <span className="crumb-sep" aria-hidden="true">
            /
          </span>
          <span className="crumb-current">{doc.title}</span>
        </nav>

        <div className="inspector-prev-next">
          {navState.index >= 0 ? (
            <span className="inspector-pos-meta tabular">
              {navState.index + 1} of {navState.docs.length} in {navState.sourceLabel}
            </span>
          ) : null}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!prevDoc}
            title={prevDoc ? `Previous: ${prevDoc.title}` : undefined}
            onClick={() => prevDoc && onInspect(prevDoc.slug)}
          >
            ← Prev
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={!nextDoc}
            title={nextDoc ? `Next: ${nextDoc.title}` : undefined}
            onClick={() => nextDoc && onInspect(nextDoc.slug)}
          >
            Next →
          </button>
        </div>
      </div>

      <div className="inspector-layout">
        <article className="inspector-card" data-family={familyKey} data-testid="vocab-inspector">
          <div className="inspector-head">
            <div className="inspector-head-info">
              <div className="vocab-badge-row">
                <span className="dom-badge">
                  <span className="dom-dot" />
                  {doc.domain}
                </span>
                <span className="scope-badge">{doc.subGroup}</span>
                {doc.scope.map((sc) => (
                  <span key={sc} className="scope-badge">
                    {sc}
                  </span>
                ))}
                {doc.isLocal ? <span className="tag tag-warn">Local only</span> : null}
              </div>
              <h2 data-testid="vocab-doc-title">{doc.title}</h2>
              {doc.summary ? <p className="vocab-card-summary">{doc.summary}</p> : null}
              <div className="vocab-mono-meta tabular inspector-meta">
                {doc.path ? `${doc.path} · ` : ""}
                {doc.termCount} terms · ~{estTokens.toLocaleString()} tok · {doc.lines} lines
              </div>
            </div>

            <div className="inspector-actions">
              <button
                type="button"
                className={`vocab-select-toggle ${selected ? "selected" : ""}`}
                aria-pressed={selected}
                onClick={() => onToggleSelect(doc.slug)}
              >
                {selected ? "✓ Selected" : "+ Select"}
              </button>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => onCopySingle(doc)}
              >
                <Icon name="copy" small /> Copy
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onAttachSingle(doc.slug)}
              >
                Attach
              </button>
              <fieldset className="segmented" aria-label="Markdown display mode">
                <button
                  type="button"
                  aria-pressed={renderView === "rendered"}
                  onClick={() => onRenderViewChange("rendered")}
                >
                  Rendered
                </button>
                <button
                  type="button"
                  aria-pressed={renderView === "raw"}
                  onClick={() => onRenderViewChange("raw")}
                >
                  Raw
                </button>
              </fieldset>
              {doc.path ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onCopyUrl(`${rawBase}/${doc.path}`)}
                >
                  <Icon name="link" small /> Copy URL
                </button>
              ) : null}
              {doc.isLocal ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEditLocalVocab(doc)}
                >
                  Edit
                </button>
              ) : null}
            </div>
          </div>

          <div className="inspector-body" data-testid="vocab-doc-viewport">
            {renderView === "rendered" ? (
              <MarkdownView
                content={extractVocabBody(doc.content)}
                docsByPath={docsByPath}
                currentDocPath={doc.path || undefined}
                blobBase={blobBase}
              />
            ) : (
              <pre className="inspector-raw">{doc.content}</pre>
            )}
          </div>
        </article>

        <aside className="inspector-aside" aria-label="Related vocabulary slices">
          <RelatedAsidePanel
            key={`${doc.slug}-same`}
            title={`Related in ${doc.domain}`}
            emptyLabel="None inside this domain"
            items={sameDomain}
            domainBySlug={domainBySlug}
            selectedVocabSet={selectedVocabSet}
            onInspect={(slug) => onInspect(slug, inspectContext)}
            onToggleSelect={onToggleSelect}
          />

          <RelatedAsidePanel
            key={`${doc.slug}-cross`}
            title="Adjacent across other domains"
            emptyLabel="No cross-domain ties listed"
            items={crossDomain}
            domainBySlug={domainBySlug}
            selectedVocabSet={selectedVocabSet}
            onInspect={(slug) => onInspect(slug, inspectContext)}
            onToggleSelect={onToggleSelect}
          />
        </aside>
      </div>
    </div>
  );
}
