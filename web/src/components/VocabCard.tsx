import { useMemo } from "react";

import type { VocabDoc } from "../domain/types.ts";
import { estimateVocabTokens, getSubGroupLabel, getVocabFamilyKey } from "../domain/vocabulary.ts";

export function VocabSelectToggle(props: {
  readonly slug: string;
  readonly selected: boolean;
  readonly onToggleSelect: (slug: string) => void;
}) {
  const { slug, selected, onToggleSelect } = props;
  return (
    <button
      type="button"
      className={`vocab-select-toggle ${selected ? "selected" : ""}`}
      aria-pressed={selected}
      onClick={() => onToggleSelect(slug)}
    >
      {selected ? "✓ Selected" : "+ Select"}
    </button>
  );
}

interface VocabCardProps {
  readonly doc: VocabDoc;
  readonly selected: boolean;
  readonly showDomainBadge: boolean;
  readonly relatedDocs: readonly VocabDoc[];
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

export function VocabCard(props: VocabCardProps) {
  const { doc, selected, showDomainBadge, relatedDocs, onToggleSelect, onInspect, onCopySingle } =
    props;
  const familyKey = getVocabFamilyKey(doc);
  const subGroup = getSubGroupLabel(doc);
  const preview = doc.previewTerms.slice(0, 4);
  const remainingTerms = Math.max(0, doc.termCount - preview.length);
  const estTokens = useMemo(() => estimateVocabTokens([doc]), [doc]);
  const topRelated = relatedDocs.slice(0, 3);

  return (
    <article
      className={`vocab-card ${selected ? "selected" : ""}`}
      data-family={familyKey}
      data-testid={`vocab-card-${doc.slug}`}
    >
      <div className="vocab-card-head">
        <button
          type="button"
          className="vocab-title-btn"
          title={doc.title}
          onClick={() => onInspect(doc.slug)}
        >
          {doc.title}
        </button>
        <VocabSelectToggle slug={doc.slug} selected={selected} onToggleSelect={onToggleSelect} />
      </div>

      <div className="vocab-badge-row">
        {showDomainBadge ? (
          <span className="dom-badge">
            <span className="dom-dot" />
            {doc.domain}
          </span>
        ) : null}
        {subGroup ? <span className="scope-badge">{subGroup}</span> : null}
        {doc.scope.map((sc) => (
          <span key={sc} className="scope-badge">
            {sc}
          </span>
        ))}
        {doc.isLocal ? <span className="tag tag-warn">Local</span> : null}
      </div>

      {doc.summary ? <p className="vocab-card-summary">{doc.summary}</p> : null}

      {preview.length > 0 ? (
        <div className="vocab-preview-terms">
          {preview.map((term) => (
            <span key={term} className="vocab-term-chip">
              {term}
            </span>
          ))}
          {remainingTerms > 0 ? (
            <span className="vocab-term-more tabular">+{remainingTerms} more</span>
          ) : null}
        </div>
      ) : null}

      {topRelated.length > 0 ? (
        <div className="vocab-card-related">
          <span>Related:</span>
          {topRelated.map((rel) => (
            <button
              key={rel.slug}
              type="button"
              className="rel-link"
              data-family={getVocabFamilyKey(rel)}
              title={`Open ${rel.title} (${rel.domain})`}
              onClick={() => onInspect(rel.slug)}
            >
              {rel.title}
            </button>
          ))}
        </div>
      ) : null}

      <div className="vocab-card-foot">
        <span className="vocab-mono-meta tabular">
          {doc.termCount} terms · ~{estTokens.toLocaleString()} tok
        </span>
        <div className="vocab-card-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => onInspect(doc.slug)}
          >
            Inspect
          </button>
          <button type="button" className="btn btn-quiet btn-sm" onClick={() => onCopySingle(doc)}>
            Copy
          </button>
        </div>
      </div>
    </article>
  );
}

interface VocabCompactRowProps {
  readonly doc: VocabDoc;
  readonly selected: boolean;
  readonly onToggleSelect: (slug: string) => void;
  readonly onInspect: (slug: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
}

export function VocabCompactRow(props: VocabCompactRowProps) {
  const { doc, selected, onToggleSelect, onInspect, onCopySingle } = props;
  const familyKey = getVocabFamilyKey(doc);
  const subGroup = getSubGroupLabel(doc);
  const previewText = doc.previewTerms.slice(0, 3).join(" · ") || doc.summary;

  return (
    <div
      className={`vocab-compact-row ${selected ? "selected" : ""}`}
      data-family={familyKey}
      data-testid={`vocab-row-${doc.slug}`}
    >
      <VocabSelectToggle slug={doc.slug} selected={selected} onToggleSelect={onToggleSelect} />

      <div className="vocab-compact-title-col">
        <button
          type="button"
          className="vocab-title-btn"
          title={doc.title}
          onClick={() => onInspect(doc.slug)}
        >
          {doc.title}
        </button>
        {subGroup ? <div className="vocab-mono-meta">{subGroup}</div> : null}
      </div>

      <div>
        <span className="dom-badge">
          <span className="dom-dot" />
          {doc.domain}
        </span>
      </div>

      <div className="vocab-badge-row">
        {doc.scope.map((sc) => (
          <span key={sc} className="scope-badge">
            {sc}
          </span>
        ))}
      </div>

      <div className="vocab-compact-preview" title={previewText}>
        {previewText}
      </div>

      <div className="vocab-card-actions vocab-compact-actions">
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onInspect(doc.slug)}
        >
          Inspect
        </button>
        <button type="button" className="btn btn-quiet btn-sm" onClick={() => onCopySingle(doc)}>
          Copy
        </button>
      </div>
    </div>
  );
}
