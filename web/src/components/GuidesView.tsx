import { useCallback, useMemo, useRef } from "react";

import { matchesSearchTerms, parseSearchTerms } from "../domain/filter.ts";
import type { AppRoute } from "../domain/routing.ts";
import type { ActiveTab, DocLinkTarget, Manifest, RefPin, RenderView } from "../domain/types.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import { DocReader } from "./DocReader.tsx";
import { useMarkdownNavigation } from "./MarkdownContent.tsx";
import { SearchField } from "./SearchField.tsx";

interface GuidesViewProps {
  readonly manifest: Manifest;
  readonly activeGuideId: string;
  readonly activeGuideSection?: string | null | undefined;
  readonly search: string;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly buildShareUrl?: (route: AppRoute) => string;
  readonly onConsumeHash: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectGuide: (slug: string) => void;
  readonly onSectionChange?: (section: string | null) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

export function GuidesView(props: GuidesViewProps) {
  const {
    manifest,
    activeGuideId,
    activeGuideSection = null,
    search,
    renderView,
    refPin,
    docsByPath,
    pendingHash,
    buildShareUrl,
    onConsumeHash,
    onSearchChange,
    onSelectGuide,
    onSectionChange,
    onRenderViewChange,
    onCopyText,
    onOpenDoc,
  } = props;

  const filtered = useMemo(() => {
    const terms = parseSearchTerms(search);
    return manifest.guides.filter((g) =>
      matchesSearchTerms([g.title, g.category, g.summary, g.content], terms),
    );
  }, [manifest.guides, search]);

  const selected =
    filtered.find((g) => g.slug === activeGuideId) ?? filtered[0] ?? manifest.guides[0] ?? null;
  const containerRef = useRef<HTMLDivElement>(null);
  const trimmedSearch = search.trim();

  const displayedSection = selected?.slug === activeGuideId ? activeGuideSection : null;

  const shareUrl = useMemo(
    () =>
      selected && buildShareUrl
        ? buildShareUrl({
            kind: "guide",
            slug: selected.slug,
            section: displayedSection,
          })
        : undefined,
    [selected, displayedSection, buildShareUrl],
  );

  const handleAnchorSelect = useCallback(
    (id: string) => {
      if (selected && selected.slug !== activeGuideId) {
        onSelectGuide(selected.slug);
      }
      onSectionChange?.(id);
    },
    [selected, activeGuideId, onSelectGuide, onSectionChange],
  );

  useMarkdownNavigation({
    containerRef,
    onOpenDoc,
    pendingHash,
    currentTab: "guides",
    currentDocId: selected?.slug,
    onConsumeHash,
    onAnchorSelect: handleAnchorSelect,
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
        >
          <span className="search-kbd" aria-hidden="true">
            /
          </span>
        </SearchField>

        <div className="field-hint tabular" aria-live="polite">
          {filtered.length} guide{filtered.length === 1 ? "" : "s"}
        </div>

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
                      <span className="prompt-row-title" title={guide.title}>
                        {guide.title}
                      </span>
                      <span className="prompt-row-meta tabular">
                        {guide.category} · {guide.lines} lines
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div className="empty-state" role="status" aria-live="polite">
              <span>
                {trimmedSearch ? `No guides match "${trimmedSearch}".` : "No guides available."}
              </span>
              {trimmedSearch ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onSearchChange("")}
                >
                  Clear search
                </button>
              ) : null}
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
          shareUrl={shareUrl}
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
