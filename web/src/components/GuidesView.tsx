import { useRef } from "react";

import { githubBlobUrl, rawBaseUrl } from "../domain/sources.ts";
import type { ActiveTab, DocLinkTarget, Manifest, RefPin, RenderView } from "../domain/types.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView, useMarkdownNavigation } from "./MarkdownContent.tsx";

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
  const blobBase = githubBlobUrl(manifest, refPin, "").replace(/\/$/, "");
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
        <div className="search-wrap">
          <label htmlFor="guidesSearch" className="sr-only">
            Search guides
          </label>
          <span className="search-icon">
            <Icon name="search" small />
          </span>
          <input
            id="guidesSearch"
            type="search"
            autoComplete="off"
            spellCheck={false}
            className="input"
            placeholder="Search guides…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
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
        <section className="composer-surface" aria-label="Guide reader">
          <div className="composer-head">
            <div className="composer-title-block">
              <h1 className="page-h1" data-testid="guide-title">
                {selected.title}
              </h1>
              {selected.summary ? (
                <p className="page-sub" style={{ marginTop: 0 }}>
                  {selected.summary}
                </p>
              ) : null}
              <div className="composer-meta-line">
                <span className="tag">{selected.category}</span>
                <span className="input-mono">{selected.path}</span>
                <span className="tabular">
                  {selected.lines} lines · {(selected.bytes / 1024).toFixed(1)} KB
                </span>
                <span className="tabular">Updated {selected.updatedAt}</span>
              </div>
            </div>

            <div className="composer-actions">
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

              <button
                type="button"
                className="btn btn-secondary"
                onClick={() =>
                  void onCopyText(
                    `${rawBaseUrl(manifest, refPin)}/${selected.path}`,
                    "Copied raw GitHub URL",
                  )
                }
              >
                <Icon name="link" small /> Copy URL
              </button>

              <button
                type="button"
                className="btn btn-primary"
                onClick={() => void onCopyText(selected.content, `Copied ${selected.path}`)}
              >
                <Icon name="copy" small /> Copy markdown
              </button>
            </div>
          </div>

          <div
            className="doc-viewport"
            style={{ maxHeight: "calc(100dvh - 245px)" }}
            data-testid="guides-doc-viewport"
          >
            {renderView === "rendered" ? (
              <MarkdownView
                content={selected.content}
                docsByPath={docsByPath}
                currentDocPath={selected.path}
                blobBase={blobBase}
              />
            ) : (
              <pre className="code-pre">{selected.content}</pre>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}
