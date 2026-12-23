import { useRef } from "react";

import type { ActiveTab, DocLinkTarget, Manifest, RefPin, RenderView } from "../domain/types.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import { DocReader } from "./DocReader.tsx";
import { useMarkdownNavigation } from "./MarkdownContent.tsx";
import { SearchField } from "./SearchField.tsx";

interface GuidesViewProps {
  readonly manifest: Manifest;
  readonly activeGuideId: string;
  readonly search: string;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly onConsumeHash: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectGuide: (slug: string) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

export function GuidesView(props: GuidesViewProps) {
  const {
    manifest,
    activeGuideId,
    search,
    renderView,
    refPin,
    docsByPath,
    pendingHash,
    onConsumeHash,
    onSearchChange,
    onSelectGuide,
    onRenderViewChange,
    onCopyText,
    onOpenDoc,
  } = props;

  const terms = search.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const filtered =
    terms.length === 0
      ? manifest.guides
      : manifest.guides.filter((g) => {
          const hay = `${g.title} ${g.category} ${g.summary} ${g.content}`.toLowerCase();
          return terms.every((word) => hay.includes(word));
        });

  const selected =
    filtered.find((g) => g.slug === activeGuideId) ?? filtered[0] ?? manifest.guides[0] ?? null;
  const containerRef = useRef<HTMLDivElement>(null);

  useMarkdownNavigation({
    containerRef,
    onOpenDoc,
    pendingHash,
    currentTab: "guides",
    currentDocId: selected?.slug,
    onConsumeHash,
  });

  return (
    <div className="rules-grid" ref={containerRef}>
      <aside className="side-rail" aria-label="Operator guides">
        <SearchField
          id="guidesSearch"
          label="Search guides"
          placeholder="Search guides…"
          value={search}
          onChange={onSearchChange}
        />

        <div className="side-rail-scroll">
          {filtered.length > 0 ? (
            <ul className="prompt-list">
              {filtered.map((guide) => {
                const active = selected?.slug === guide.slug;
                return (
                  <li key={guide.slug} className={`prompt-row ${active ? "active" : ""}`}>
                    <button
                      type="button"
                      className="prompt-row-select"
                      aria-current={active ? "true" : undefined}
                      onClick={() => onSelectGuide(guide.slug)}
                    >
                      <span className="prompt-row-title">{guide.title}</span>
                      <span className="prompt-row-meta tabular">
                        {guide.category} · {guide.lines} lines
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="empty-state">
              <span>No guides match "{search}".</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => onSearchChange("")}
              >
                Clear search
              </button>
            </div>
          )}
        </div>
      </aside>

      {selected ? (
        <DocReader
          manifest={manifest}
          refPin={refPin}
          doc={selected}
          tag={selected.category}
          summary={selected.summary}
          ariaLabel="Guide reader"
          titleTestId="guide-title"
          viewportTestId="guides-doc-viewport"
          renderView={renderView}
          docsByPath={docsByPath}
          onRenderViewChange={onRenderViewChange}
          onCopyText={onCopyText}
        />
      ) : null}
    </div>
  );
}
