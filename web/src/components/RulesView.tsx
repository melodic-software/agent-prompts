import { useCallback, useMemo, useRef } from "react";

import { filterRulesDocs } from "../domain/filter.ts";
import { type AppRoute, ruleDocToRoutePath } from "../domain/routing.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  RefPin,
  RenderView,
  RuleBindAction,
} from "../domain/types.ts";
import type { PendingDocHash } from "../state/useAppState.ts";
import { DocReader } from "./DocReader.tsx";
import { useMarkdownNavigation } from "./MarkdownContent.tsx";
import { SearchField } from "./SearchField.tsx";

interface RulesViewProps {
  readonly manifest: Manifest;
  readonly selectedRuleId: string;
  readonly activeRuleSection?: string | null | undefined;
  readonly search: string;
  readonly renderView: RenderView;
  readonly refPin: RefPin;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pendingHash: PendingDocHash | null;
  readonly buildShareUrl?: (route: AppRoute) => string;
  readonly onConsumeHash: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectRule: (ruleId: string) => void;
  readonly onSectionChange?: (section: string | null) => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onBindAction: (action: RuleBindAction) => void;
  readonly onCopyText: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
}

export function RulesView(props: RulesViewProps) {
  const {
    manifest,
    selectedRuleId,
    activeRuleSection = null,
    search,
    renderView,
    refPin,
    docsByPath,
    pendingHash,
    buildShareUrl,
    onConsumeHash,
    onSearchChange,
    onSelectRule,
    onSectionChange,
    onRenderViewChange,
    onBindAction,
    onCopyText,
    onOpenDoc,
  } = props;

  const filtered = useMemo(
    () => filterRulesDocs(manifest.rulesDocs, search),
    [manifest.rulesDocs, search],
  );
  const selected =
    filtered.find((d) => d.id === selectedRuleId) ?? filtered[0] ?? manifest.rulesDocs[0] ?? null;
  const groups = useMemo(() => Array.from(new Set(filtered.map((d) => d.group))), [filtered]);
  const bindAction = selected?.bindAction;
  const viewportRef = useRef<HTMLDivElement>(null);
  const trimmedSearch = search.trim();

  const displayedSection = selected?.id === selectedRuleId ? activeRuleSection : null;

  const shareUrl = useMemo(
    () =>
      selected && buildShareUrl
        ? buildShareUrl({
            kind: "rule",
            rulePath: ruleDocToRoutePath(selected),
            section: displayedSection,
          })
        : undefined,
    [selected, displayedSection, buildShareUrl],
  );

  const handleAnchorSelect = useCallback(
    (id: string) => {
      if (selected && selected.id !== selectedRuleId) {
        onSelectRule(selected.id);
      }
      onSectionChange?.(id);
    },
    [selected, selectedRuleId, onSelectRule, onSectionChange],
  );

  useMarkdownNavigation({
    containerRef: viewportRef,
    onOpenDoc,
    pendingHash,
    currentTab: "rules",
    currentDocId: selected?.id,
    onConsumeHash,
    onAnchorSelect: handleAnchorSelect,
  });

  return (
    <div className="rules-grid" ref={viewportRef}>
      <aside className="side-rail" aria-label="Rules library">
        <SearchField
          id="rulesSearch"
          label="Search rules library"
          placeholder="Search rules, adapters…"
          value={search}
          onChange={onSearchChange}
        >
          <span className="search-kbd" aria-hidden="true">
            /
          </span>
        </SearchField>

        <div className="field-hint tabular" aria-live="polite">
          {filtered.length} rule{filtered.length === 1 ? "" : "s"}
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
                            <span className="prompt-row-title" title={doc.title}>
                              {doc.title}
                            </span>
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
            <div className="empty-state" role="status" aria-live="polite">
              <span>
                {trimmedSearch ? `No rules match "${trimmedSearch}".` : "No rules available."}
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
          tag={selected.group}
          shareUrl={shareUrl}
          ariaLabel="Rule viewer"
          viewportTestId="rules-doc-viewport"
          extraAction={
            bindAction ? (
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => onBindAction(bindAction)}
              >
                {bindAction.label}
              </button>
            ) : null
          }
          renderView={renderView}
          docsByPath={docsByPath}
          onRenderViewChange={onRenderViewChange}
          onCopyText={onCopyText}
        />
      ) : null}
    </div>
  );
}
