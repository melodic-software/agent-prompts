import { useEffect, useRef, useState } from "react";

import { buildAssembledPrompt } from "../domain/assemble.ts";
import { filterAndSortPrompts } from "../domain/filter.ts";
import { formatInlineCodeHtml } from "../domain/markdown.ts";
import { buildSourceFilesMap, rawBaseUrl } from "../domain/sources.ts";
import type {
  Manifest,
  ParamValuesMap,
  Profile,
  PromptItem,
  RenderView,
  SessionOverrides,
  SortMode,
} from "../domain/types.ts";

import { Icon } from "./Icons.tsx";
import { ParametersCard } from "./ParametersCard.tsx";
import { PreviewPane } from "./PreviewPane.tsx";
import { SessionDefaultsCard } from "./SessionDefaultsCard.tsx";

interface ComposerViewProps {
  readonly manifest: Manifest;
  readonly prompts: readonly PromptItem[];
  readonly item: PromptItem;
  readonly activeProfile: Profile;
  readonly overridesOn: boolean;
  readonly sessionOverrides: SessionOverrides;
  readonly paramValues: ParamValuesMap;
  readonly pinned: ReadonlySet<string>;
  readonly search: string;
  readonly sort: SortMode;
  readonly showDeprecated: boolean;
  readonly renderView: RenderView;
  readonly railOpen: boolean;
  readonly modKey: string;
  readonly onBackToCatalog: () => void;
  readonly onToggleRail: () => void;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectPrompt: (slug: string) => void;
  readonly onTogglePin: (slug: string) => void;
  readonly onEditLocalPrompt: (item: PromptItem) => void;
  readonly onSetParam: (slug: string, name: string, value: string) => void;
  readonly onResetParams: (slug: string) => void;
  readonly onPatchSession: (patch: Partial<SessionOverrides>) => void;
  readonly onResetSession: () => void;
  readonly onSaveSessionToProfile: () => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (text: string, toastMessage?: string) => Promise<void>;
  readonly onOpenRule: (ruleId: string) => void;
}

export function ComposerView(props: ComposerViewProps) {
  const {
    manifest,
    prompts,
    item,
    activeProfile,
    overridesOn,
    sessionOverrides,
    paramValues,
    pinned,
    search,
    sort,
    showDeprecated,
    renderView,
    railOpen,
    modKey,
    onBackToCatalog,
    onToggleRail,
    onSearchChange,
    onSelectPrompt,
    onTogglePin,
    onEditLocalPrompt,
    onSetParam,
    onResetParams,
    onPatchSession,
    onResetSession,
    onSaveSessionToProfile,
    onRenderViewChange,
    onCopyText,
    onOpenRule,
  } = props;

  const [copiedPrompt, setCopiedPrompt] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
    };
  }, []);

  const assembled = buildAssembledPrompt({
    manifest,
    item,
    profile: activeProfile,
    overridesOn,
    sessionOverrides,
    paramValues,
  });
  const eff = assembled.effective;
  const filesMap = buildSourceFilesMap(manifest, item);
  const visibleParams = item.params.filter((p) => p.kind !== "harness");
  const isPinned = pinned.has(item.slug);
  const canCopyUrl = !item.isLocal;

  const railItems = railOpen
    ? filterAndSortPrompts({
        prompts,
        search,
        category: "All",
        sort,
        showDeprecated,
        pinned,
      })
    : [];

  function handleCopyPrompt() {
    void onCopyText(assembled.text).then(() => {
      setCopiedPrompt(true);
      if (copyTimerRef.current !== null) window.clearTimeout(copyTimerRef.current);
      copyTimerRef.current = window.setTimeout(() => setCopiedPrompt(false), 1500);
    });
  }

  return (
    <>
      <div className="composer-top-strip">
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            data-testid="back-to-catalog"
            onClick={onBackToCatalog}
          >
            <Icon name="arrowLeft" small /> Catalog
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            aria-pressed={railOpen}
            data-testid="toggle-rail-btn"
            onClick={onToggleRail}
          >
            <Icon name="panelLeft" small /> {railOpen ? "Hide list" : "Show list"}
          </button>
        </div>
        <span className="field-hint">
          Active profile: <strong>{activeProfile.name}</strong>
        </span>
      </div>

      <div className={`composer-layout ${railOpen ? "with-rail" : ""}`}>
        {railOpen ? (
          <aside className="side-rail" aria-label="Prompt switcher rail" data-testid="composer-rail">
            <div className="search-wrap">
              <label htmlFor="railSearch" className="sr-only">
                Filter prompts
              </label>
              <span className="search-icon">
                <Icon name="search" small />
              </span>
              <input
                id="railSearch"
                type="search"
                autoComplete="off"
                spellCheck={false}
                className="input"
                placeholder="Filter…"
                value={search}
                onChange={(e) => onSearchChange(e.target.value)}
              />
            </div>

            <div className="side-rail-scroll">
              <ul className="prompt-list">
                {railItems.map((p) => {
                  const active = p.slug === item.slug;
                  return (
                    <li key={p.slug} className={`prompt-row ${active ? "active" : ""}`}>
                      <button
                        type="button"
                        className="prompt-row-select"
                        aria-current={active ? "true" : undefined}
                        onClick={() => onSelectPrompt(p.slug)}
                      >
                        <span className="prompt-row-title">{p.title}</span>
                        <span className="prompt-row-meta">{p.category}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          </aside>
        ) : null}

        <section className="composer-surface" aria-label="Prompt composer">
          <div className="composer-head">
            <div className="composer-title-block">
              <h1 className="page-h1" data-testid="composer-title">
                {item.title}
              </h1>
              <p
                className="page-sub"
                style={{ marginTop: 0 }}
                // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML-escaped inline code only
                dangerouslySetInnerHTML={{ __html: formatInlineCodeHtml(item.summary) }}
              />
              <div className="composer-meta-line">
                <span className="tag">{item.category}</span>
                {item.isLocal ? <span className="tag tag-warn">Local only</span> : null}
                {item.updatedAt ? <span className="tabular">Updated {item.updatedAt}</span> : null}
                {item.sourceUrl ? (
                  <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
                    <span
                      // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML-escaped inline code only
                      dangerouslySetInnerHTML={{
                        __html: formatInlineCodeHtml(item.sourceLabel || "Source"),
                      }}
                    />
                    <Icon name="external" small />
                  </a>
                ) : (
                  <span
                    // biome-ignore lint/security/noDangerouslySetInnerHtml: HTML-escaped inline code only
                    dangerouslySetInnerHTML={{
                      __html: formatInlineCodeHtml(item.sourceLabel || "Built-in"),
                    }}
                  />
                )}
              </div>
            </div>

            <div className="composer-actions">
              {item.isLocal ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => onEditLocalPrompt(item)}
                >
                  Edit
                </button>
              ) : null}
              {item.slug !== "__general__" ? (
                <button
                  type="button"
                  className="btn-icon"
                  aria-pressed={isPinned}
                  aria-label={isPinned ? "Unpin prompt" : "Pin prompt"}
                  title={isPinned ? "Unpin" : "Pin"}
                  style={isPinned ? { color: "var(--warn)" } : undefined}
                  onClick={() => onTogglePin(item.slug)}
                >
                  <Icon name="pin" />
                </button>
              ) : null}
              {canCopyUrl ? (
                <button
                  type="button"
                  className="btn btn-secondary"
                  data-testid="copy-url-btn"
                  onClick={() =>
                    void onCopyText(
                      `${rawBaseUrl(manifest, eff.refPin)}/${item.primaryPath}`,
                      "Copied raw GitHub URL",
                    )
                  }
                >
                  <Icon name="link" small /> Copy URL
                </button>
              ) : null}
              <button
                type="button"
                className="btn btn-primary"
                data-testid="copy-prompt-btn"
                title={`Copy prompt (${modKey}+Shift+C)`}
                onClick={handleCopyPrompt}
              >
                <Icon name={copiedPrompt ? "check" : "copy"} small />
                {copiedPrompt ? "Copied" : "Copy prompt"}
              </button>
            </div>
          </div>

          {item.status === "deprecated" ? (
            <div className="callout" data-testid="deprecation-callout">
              <div>
                <strong>Deprecated:</strong>{" "}
                {item.deprecationNote ?? "Superseded by a newer prompt."}
              </div>
              {item.supersededBy ? (
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => {
                    if (item.supersededBy) onSelectPrompt(item.supersededBy);
                  }}
                >
                  Open replacement
                </button>
              ) : null}
            </div>
          ) : null}

          <SessionDefaultsCard
            manifest={manifest}
            item={item}
            activeProfile={activeProfile}
            effective={eff}
            onPatchSession={onPatchSession}
            onResetSession={onResetSession}
            onSaveSessionToProfile={onSaveSessionToProfile}
          />

          <div className={`composer-work-grid ${visibleParams.length > 0 ? "split" : ""}`}>
            {visibleParams.length > 0 ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 14, minWidth: 0 }}>
                <ParametersCard
                  item={item}
                  visibleParams={visibleParams}
                  effective={eff}
                  paramValues={paramValues}
                  activeProfile={activeProfile}
                  sessionOverrides={sessionOverrides}
                  onSetParam={onSetParam}
                  onResetParams={onResetParams}
                />
              </div>
            ) : null}

            <PreviewPane
              manifest={manifest}
              assembledText={assembled.text}
              outputMode={eff.outputMode}
              refPin={eff.refPin}
              renderView={renderView}
              filesMap={filesMap}
              onOutputModeChange={(mode) => onPatchSession({ outputMode: mode })}
              onRenderViewChange={onRenderViewChange}
              onCopyText={onCopyText}
              onOpenRule={onOpenRule}
            />
          </div>
        </section>
      </div>
    </>
  );
}
