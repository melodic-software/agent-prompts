import { useMemo } from "react";

import type { DocLinkTarget, RenderView, VocabDoc, VocabDomain } from "../domain/types.ts";
import { estimateVocabTokens, getRelatedVocabs, getVocabDomainKey } from "../domain/vocabulary.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView } from "./MarkdownContent.tsx";

interface VocabInspectorProps {
  readonly doc: VocabDoc;
  readonly domain: VocabDomain | null;
  readonly allVocabs: readonly VocabDoc[];
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly renderView: RenderView;
  readonly rawBase: string;
  readonly blobBase: string;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly onBackToResults: () => void;
  readonly onBackToDomains: () => void;
  readonly onDrillDomain: (domainSlug: string, subGroup?: string) => void;
  readonly onInspect: (slug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
  readonly onAttachSingle: (slug: string) => void;
  readonly onEditLocalVocab: (doc: VocabDoc) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyUrl: (url: string) => void;
}

interface RelatedItemRowProps {
  readonly item: VocabDoc;
  readonly selected: boolean;
  readonly onInspect: (slug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
}

function RelatedItemRow(props: RelatedItemRowProps) {
  const { item, selected, onInspect, onToggleSelect } = props;
  const domKey = getVocabDomainKey(item);
  return (
    <div className="related-item" data-domain={domKey}>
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

export function VocabInspector(props: VocabInspectorProps) {
  const {
    doc,
    domain,
    allVocabs,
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

  const domainKey = getVocabDomainKey(doc);
  const selected = selectedVocabSet.has(doc.slug);
  const estTokens = useMemo(() => estimateVocabTokens([doc]), [doc]);

  const { sameDomain, crossDomain } = useMemo(
    () => getRelatedVocabs(doc.slug, allVocabs, relatedGraph),
    [doc.slug, allVocabs, relatedGraph],
  );

  const { prevDoc, nextDoc } = useMemo(() => {
    const idx = allVocabs.findIndex((item) => item.slug === doc.slug);
    if (idx < 0) return { prevDoc: null, nextDoc: null };
    return {
      prevDoc: idx > 0 ? (allVocabs[idx - 1] ?? null) : null,
      nextDoc: idx < allVocabs.length - 1 ? (allVocabs[idx + 1] ?? null) : null,
    };
  }, [allVocabs, doc.slug]);

  return (
    <div className="vocab-inspector">
      <div className="inspector-nav-bar">
        <nav className="vocab-breadcrumbs" aria-label="Breadcrumb">
          <button type="button" className="btn btn-sm btn-subtle" onClick={onBackToResults}>
            ← Back to results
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
        <article className="inspector-card" data-domain={domainKey} data-testid="vocab-inspector">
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
                {selected ? "✓ Selected in package" : "+ Add to package"}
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
                content={doc.content}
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
          <div className="aside-panel">
            <h3>
              Related in {doc.domain} ({sameDomain.length})
            </h3>
            {sameDomain.length > 0 ? (
              sameDomain.map((item) => (
                <RelatedItemRow
                  key={item.slug}
                  item={item}
                  selected={selectedVocabSet.has(item.slug)}
                  onInspect={onInspect}
                  onToggleSelect={onToggleSelect}
                />
              ))
            ) : (
              <span className="vocab-mono-meta">None inside this domain</span>
            )}
          </div>

          <div className="aside-panel">
            <h3>Adjacent across other domains ({crossDomain.length})</h3>
            {crossDomain.length > 0 ? (
              crossDomain.map((item) => (
                <RelatedItemRow
                  key={item.slug}
                  item={item}
                  selected={selectedVocabSet.has(item.slug)}
                  onInspect={onInspect}
                  onToggleSelect={onToggleSelect}
                />
              ))
            ) : (
              <span className="vocab-mono-meta">No cross-domain ties listed</span>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
