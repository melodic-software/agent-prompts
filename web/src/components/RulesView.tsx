import { useRef } from "react";

import { filterRulesDocs } from "../domain/filter.ts";
import { githubBlobUrl, rawBaseUrl } from "../domain/sources.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  RefPin,
  RenderView,
  RuleBindAction,
} from "../domain/types.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import { Icon } from "./Icons.tsx";
import { MarkdownView, useMarkdownNavigation } from "./MarkdownContent.tsx";

interface RulesViewProps {
  readonly manifest: Manifest;
  readonly selectedRuleId: string;
  readonly search: string;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly onConsumeHash: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectRule: (ruleId: string) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onBindAction: (action: RuleBindAction) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

export function RulesView(props: RulesViewProps) {
  const {
    manifest,
    selectedRuleId,
    search,
    renderView,
    refPin,
    docsByPath,
    pendingHash,
    onConsumeHash,
    onSearchChange,
    onSelectRule,
    onRenderViewChange,
    onBindAction,
    onCopyText,
    onOpenDoc,
  } = props;

  const filtered = filterRulesDocs(manifest.rulesDocs, search);
  const selected =
    filtered.find((d) => d.id === selectedRuleId) ?? filtered[0] ?? manifest.rulesDocs[0] ?? null;
  const groups = Array.from(new Set(filtered.map((d) => d.group)));
  const blobBase = githubBlobUrl(manifest, refPin, "").replace(/\/$/, "");
  const viewportRef = useRef<HTMLDivElement>(null);

  useMarkdownNavigation({
    containerRef: viewportRef,
    onOpenDoc,
    pendingHash,
    currentTab: "rules",
    currentDocId: selected?.id,
    onConsumeHash,
  });

  return (
    <div className="rules-grid" ref={viewportRef}>
      <aside className="side-rail" aria-label="Rules library">
        <div className="search-wrap">
          <label htmlFor="rulesSearch" className="sr-only">
            Search rules library
          </label>
          <span className="search-icon">
            <Icon name="search" small />
          </span>
          <input
            id="rulesSearch"
            type="search"
            autoComplete="off"
            spellCheck={false}
            className="input"
            placeholder="Search rules, adapters…"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="side-rail-scroll">
          {groups.length > 0 ? (
            groups.map((group) => (
              <div key={group}>
                <div className="rules-group-label">{group}</div>
                <ul className="prompt-list">
                  {filtered
                    .filter((d) => d.group === group)
                    .map((doc) => {
                      const active = selected?.id === doc.id;
                      return (
                        <li key={doc.id} className={`prompt-row ${active ? "active" : ""}`}>
                          <button
                            type="button"
                            className="prompt-row-select"
                            aria-current={active ? "true" : undefined}
                            onClick={() => onSelectRule(doc.id)}
                          >
                            <span className="prompt-row-title">{doc.title}</span>
                            <span className="prompt-row-meta tabular">
                              {doc.path} · {doc.lines} lines
                            </span>
                          </button>
                        </li>
                      );
                    })}
                </ul>
              </div>
            ))
          ) : (
            <div className="empty-state">
              <span>No rules match "{search}".</span>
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
        <section className="composer-surface" aria-label="Rule viewer">
          <div className="composer-head">
            <div className="composer-title-block">
              <h1 className="page-h1">{selected.title}</h1>
              <div className="composer-meta-line">
                <span className="tag">{selected.group}</span>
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

              {selected.bindAction ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => {
                    if (selected.bindAction) onBindAction(selected.bindAction);
                  }}
                >
                  {selected.bindAction.label}
                </button>
              ) : null}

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
            data-testid="rules-doc-viewport"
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
