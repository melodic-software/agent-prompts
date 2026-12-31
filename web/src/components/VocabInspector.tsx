import { useMemo, useState } from "react";

import type { AppRoute } from "../domain/routing.ts";
import type {
  DocLinkTarget,
  RenderView,
  VocabDoc,
  VocabDomain,
  VocabInspectContext,
  VocabViewMode,
} from "../domain/types.ts";
import { parseVocabSections } from "../domain/vocabSections.ts";
import {
  estimateVocabTokens,
  extractVocabBody,
  getRelatedVocabs,
  getVocabFamilyKey,
  resolveInspectorNavigation,
} from "../domain/vocabulary.ts";
import { useCopiedKey } from "../state/uiHooks.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView } from "./MarkdownContent.tsx";
import { RenderViewToggle } from "./SegmentedControl.tsx";
import { VocabSelectToggle } from "./VocabCard.tsx";
import { VocabInspectorSections } from "./VocabInspectorSections.tsx";

const RELATED_PREVIEW_CAP = 6;
const NOOP_COPY = (): void => {};

interface VocabInspectorProps {
  readonly doc: VocabDoc;
  readonly domain: VocabDomain | null;
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly inspectContext: VocabInspectContext | null;
  readonly vocabMode: VocabViewMode;
  readonly activeDomain: VocabDomain | null;
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly renderView: RenderView;
  readonly rawBase: string;
  readonly blobBase: string;
  readonly shareUrlFor?: (route: AppRoute) => string;
  readonly selectedShareSlugs?: readonly string[];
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
  readonly onCopyText?:
    | ((text: string, toastMessage?: string, onCopied?: () => void) => Promise<void>)
    | undefined;
  readonly onOrchestrateSelected?: ((doc: VocabDoc, selectedMarkdown: string) => void) | undefined;
  readonly tickedTerms: readonly string[];
  readonly onTickTerms: (ids: readonly string[]) => void;
  readonly onClearTickedTerms: () => void;
}

function RelatedItemRow(props: {
  readonly item: VocabDoc;
  readonly familyKey: string;
  readonly selected: boolean;
  readonly onInspect: (slug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
}) {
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
  readonly selectedVocabSet: ReadonlySet<string>;
  readonly onInspect: (slug: string) => void;
  readonly onToggleSelect: (slug: string) => void;
}

function RelatedAsidePanel(props: RelatedAsidePanelProps) {
  const { title, emptyLabel, items, selectedVocabSet, onInspect, onToggleSelect } = props;
  const [expanded, setExpanded] = useState(false);
  const needsCap = items.length > RELATED_PREVIEW_CAP;
  const visibleItems = expanded || !needsCap ? items : items.slice(0, RELATED_PREVIEW_CAP);

  return (
    <div className="aside-panel">
      <h3 className="tabular">
        {title} ({items.length})
      </h3>
      {visibleItems.length > 0 ? (
        <>
          {visibleItems.map((item) => (
            <RelatedItemRow
              key={item.slug}
              item={item}
              familyKey={getVocabFamilyKey(item)}
              selected={selectedVocabSet.has(item.slug)}
              onInspect={onInspect}
              onToggleSelect={onToggleSelect}
            />
          ))}
          {needsCap ? (
            <button
              type="button"
              className="btn btn-quiet btn-sm aside-expand-btn tabular"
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

function InspectorRemoteCopyButtons(props: {
  readonly doc: VocabDoc;
  readonly rawBase: string;
  readonly shareUrlFor: VocabInspectorProps["shareUrlFor"];
  readonly selectedShareSlugs: VocabInspectorProps["selectedShareSlugs"];
  readonly onCopyText: VocabInspectorProps["onCopyText"];
}) {
  const { doc, rawBase, shareUrlFor, selectedShareSlugs, onCopyText } = props;
  const { copiedKey, markCopied } = useCopiedKey();
  if (doc.isLocal || !doc.path) return null;
  const linkCopied = copiedKey === "link";
  const rawCopied = copiedKey === "raw";

  return (
    <>
      <button
        type="button"
        className={`btn btn-secondary btn-sm${linkCopied ? " btn-copied" : ""}`}
        data-testid="vocab-copy-link-btn"
        aria-label={`Copy link to ${doc.title}`}
        title="Copy shareable page link"
        onClick={() => {
          if (!shareUrlFor || !onCopyText) return;
          const url = shareUrlFor({
            kind: "vocab-slice",
            domainSlug: doc.domainSlug,
            sliceSlug: doc.slug,
            sel: selectedShareSlugs ?? [],
          });
          void onCopyText(url, "Copied shareable link", () => markCopied("link"));
        }}
      >
        <Icon name={linkCopied ? "check" : "link"} small /> {linkCopied ? "Copied" : "Copy link"}
      </button>
      <button
        type="button"
        className={`btn btn-secondary btn-sm${rawCopied ? " btn-copied" : ""}`}
        data-testid="vocab-copy-raw-url-btn"
        aria-label={`Copy raw URL for ${doc.path} (for AI agents)`}
        title="Copy raw GitHub Markdown URL for AI agents"
        onClick={() => {
          if (!onCopyText) return;
          void onCopyText(`${rawBase}/${doc.path}`, "Copied raw GitHub URL", () =>
            markCopied("raw"),
          );
        }}
      >
        <Icon name={rawCopied ? "check" : "code"} small /> {rawCopied ? "Copied" : "Copy raw URL"}
      </button>
    </>
  );
}

function CrumbSep({ label = "/" }: { readonly label?: string }) {
  return (
    <span className="crumb-sep" aria-hidden="true">
      {label}
    </span>
  );
}

function InspectorNavBar(
  props: Pick<
    VocabInspectorProps,
    "doc" | "domain" | "onBackToResults" | "onBackToDomains" | "onDrillDomain" | "onInspect"
  > & { readonly navState: ReturnType<typeof resolveInspectorNavigation> },
) {
  const { doc, domain, navState, onBackToResults, onBackToDomains, onDrillDomain, onInspect } =
    props;
  const { prevDoc, nextDoc, backLabel } = navState;
  return (
    <div className="inspector-nav-bar">
      <nav className="vocab-breadcrumbs" aria-label="Breadcrumb">
        <button type="button" className="btn btn-quiet btn-sm" onClick={onBackToResults}>
          ← Back to {backLabel}
        </button>
        <CrumbSep label="|" />
        <button type="button" className="crumb-btn" onClick={onBackToDomains}>
          All Domains
        </button>
        {domain ? (
          <>
            <CrumbSep />
            <button type="button" className="crumb-btn" onClick={() => onDrillDomain(domain.slug)}>
              {domain.title}
            </button>
            <CrumbSep />
            <button
              type="button"
              className="crumb-btn"
              onClick={() => onDrillDomain(domain.slug, doc.subGroup)}
            >
              {doc.subGroup}
            </button>
          </>
        ) : null}
        <CrumbSep />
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
  );
}

function InspectorBody(props: VocabInspectorProps) {
  const { doc, renderView, docsByPath, blobBase, onCopyText, onOrchestrateSelected } = props;
  const hasSections = useMemo(() => parseVocabSections(doc.content).length > 0, [doc.content]);
  if (renderView !== "rendered") return <pre className="inspector-raw">{doc.content}</pre>;
  if (hasSections) {
    return (
      <VocabInspectorSections
        doc={doc}
        onCopyText={onCopyText ?? NOOP_COPY}
        tickedTerms={props.tickedTerms}
        onTickTerms={props.onTickTerms}
        onClearTickedTerms={props.onClearTickedTerms}
        onOrchestrateSelected={
          onOrchestrateSelected ? (md) => onOrchestrateSelected(doc, md) : undefined
        }
      />
    );
  }
  return (
    <MarkdownView
      content={extractVocabBody(doc.content, 0)}
      docsByPath={docsByPath}
      currentDocPath={doc.path || undefined}
      blobBase={blobBase}
      headingOffset={1}
    />
  );
}

export function VocabInspector(props: VocabInspectorProps) {
  const { doc, domain, allVocabs, vocabBySlug, inspectContext, vocabMode, activeDomain } = props;
  const { selectedVocabSet, relatedGraph, onInspect, onToggleSelect } = props;

  const familyKey = getVocabFamilyKey(doc);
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

  return (
    <div className="vocab-inspector">
      <InspectorNavBar
        doc={doc}
        domain={domain}
        navState={navState}
        onBackToResults={props.onBackToResults}
        onBackToDomains={props.onBackToDomains}
        onDrillDomain={props.onDrillDomain}
        onInspect={onInspect}
      />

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
              <VocabSelectToggle
                slug={doc.slug}
                selected={selected}
                onToggleSelect={onToggleSelect}
              />
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => props.onCopySingle(doc)}
              >
                <Icon name="copy" small /> Copy
              </button>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => props.onAttachSingle(doc.slug)}
              >
                Attach
              </button>
              <RenderViewToggle value={props.renderView} onChange={props.onRenderViewChange} />
              <InspectorRemoteCopyButtons
                doc={doc}
                rawBase={props.rawBase}
                shareUrlFor={props.shareUrlFor}
                selectedShareSlugs={props.selectedShareSlugs}
                onCopyText={props.onCopyText}
              />
              {doc.isLocal ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => props.onEditLocalVocab(doc)}
                >
                  Edit
                </button>
              ) : null}
            </div>
          </div>

          <div className="inspector-body" data-testid="vocab-doc-viewport">
            <InspectorBody {...props} />
          </div>
        </article>

        <aside className="inspector-aside" aria-label="Related vocabulary slices">
          <RelatedAsidePanel
            key={`${doc.slug}-same`}
            title={`Related in ${doc.domain}`}
            emptyLabel="None inside this domain"
            items={sameDomain}
            selectedVocabSet={selectedVocabSet}
            onInspect={(slug) => onInspect(slug, inspectContext)}
            onToggleSelect={onToggleSelect}
          />

          <RelatedAsidePanel
            key={`${doc.slug}-cross`}
            title="Adjacent across other domains"
            emptyLabel="No cross-domain ties listed"
            items={crossDomain}
            selectedVocabSet={selectedVocabSet}
            onInspect={(slug) => onInspect(slug, inspectContext)}
            onToggleSelect={onToggleSelect}
          />
        </aside>
      </div>
    </div>
  );
}
