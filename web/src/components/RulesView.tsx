import { useRef } from "react";

import { filterRulesDocs } from "../domain/filter.ts";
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
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<boolean>;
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
  const bindAction = selected?.bindAction;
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
        <SearchField
          id="rulesSearch"
          label="Search rules library"
          placeholder="Search rules, adapters…"
          value={search}
          onChange={onSearchChange}
        />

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
        <DocReader
          manifest={manifest}
          refPin={refPin}
          doc={selected}
          tag={selected.group}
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
