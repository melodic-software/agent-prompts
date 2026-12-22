import { useEffect, useRef, useState } from "react";

import { buildAssembledPrompt } from "../domain/assemble.ts";
import { filterAndSortPrompts } from "../domain/filter.ts";
import { resolveActiveRuleDocs } from "../domain/lifecycleStages.ts";
import { buildSourceFilesMap, rawBaseUrl } from "../domain/sources.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  ParamValuesMap,
  Profile,
  PromptItem,
  RenderView,
  SessionOverrides,
  SortMode,
  VocabDoc,
  VocabPreset,
} from "../domain/types.ts";
import { Icon } from "./Icons.tsx";
import { InlineCodeText } from "./MarkdownContent.tsx";
import { ParametersCard } from "./ParametersCard.tsx";
import { PreviewPane } from "./PreviewPane.tsx";
import { SessionDefaultsCard } from "./SessionDefaultsCard.tsx";
import { VocabPickerCard } from "./VocabPickerCard.tsx";

interface ComposerViewProps {
  readonly manifest: Manifest;
  readonly prompts: readonly PromptItem[];
  readonly item: PromptItem;
  readonly activeProfile: Profile;
  readonly overridesOn: boolean;
  readonly sessionOverrides: SessionOverrides;
  readonly paramValues: ParamValuesMap;
  readonly allVocabs: readonly VocabDoc[];
  readonly vocabPresets: readonly VocabPreset[];
  readonly attachedVocabs: readonly VocabDoc[];
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pinned: ReadonlySet<string>;
  readonly search: string;
  readonly sort: SortMode;
  readonly showDeprecated: boolean;
  readonly renderView: RenderView;
  readonly railOpen: boolean;
  readonly sessionDefaultsOpen: boolean;
  readonly modKey: string;
  readonly onBackToCatalog: () => void;
  readonly onToggleRail: () => void;
  readonly onToggleSessionDefaults: () => void;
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
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
  readonly onBrowseVocabulary: () => void;
}

function ComposerRail(props: {
  readonly items: readonly PromptItem[];
  readonly activeSlug: string;
  readonly search: string;
  readonly onSearchChange: (value: string) => void;
  readonly onSelectPrompt: (slug: string) => void;
}) {
  const { items, activeSlug, search, onSearchChange, onSelectPrompt } = props;
  return (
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
          {items.map((p) => {
            const active = p.slug === activeSlug;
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
  );
}

interface ComposerHeaderProps {
  readonly item: PromptItem;
  readonly isPinned: boolean;
  readonly copiedPrompt: boolean;
  readonly modKey: string;
  readonly rawUrl: string;
  readonly onEditLocalPrompt: (item: PromptItem) => void;
  readonly onTogglePin: (slug: string) => void;
  readonly onCopyUrl: (url: string) => void;
  readonly onCopyPrompt: () => void;
}

function ComposerActions(props: ComposerHeaderProps) {
  const {
    item,
    isPinned,
    copiedPrompt,
    modKey,
    rawUrl,
    onEditLocalPrompt,
    onTogglePin,
    onCopyUrl,
    onCopyPrompt,
  } = props;
  const pinLabel = isPinned ? "Unpin" : "Pin";

  return (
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
      {item.slug === "__general__" ? null : (
        <button
          type="button"
          className="btn-icon"
          aria-pressed={isPinned}
          aria-label={`${pinLabel} prompt`}
          title={pinLabel}
          style={isPinned ? { color: "var(--warn)" } : undefined}
          onClick={() => onTogglePin(item.slug)}
        >
          <Icon name="pin" />
        </button>
      )}
      {!item.isLocal ? (
        <button
          type="button"
          className="btn btn-secondary"
          data-testid="copy-url-btn"
          onClick={() => onCopyUrl(rawUrl)}
        >
          <Icon name="link" small /> Copy URL
        </button>
      ) : null}
      <button
        type="button"
        className="btn btn-primary"
        data-testid="copy-prompt-btn"
        title={`Copy prompt (${modKey}+Shift+C)`}
        onClick={onCopyPrompt}
      >
        <Icon name={copiedPrompt ? "check" : "copy"} small />
        {copiedPrompt ? "Copied" : "Copy prompt"}
      </button>
    </div>
  );
}

function ComposerHeader(props: ComposerHeaderProps) {
  const { item } = props;
  const sourceLabel = item.sourceLabel || (item.sourceUrl ? "Source" : "Built-in");

  return (
    <div className="composer-head">
      <div className="composer-title-block">
        <h1 className="page-h1" data-testid="composer-title">
          {item.title}
        </h1>
        <p className="page-sub" style={{ marginTop: 0 }}>
          <InlineCodeText text={item.summary} />
        </p>
        <div className="composer-meta-line">
          <span className="tag">{item.category}</span>
          {item.isLocal ? <span className="tag tag-warn">Local only</span> : null}
          {item.updatedAt ? <span className="tabular">Updated {item.updatedAt}</span> : null}
          {item.sourceUrl ? (
            <a href={item.sourceUrl} target="_blank" rel="noopener noreferrer">
              <span>
                <InlineCodeText text={sourceLabel} />
              </span>
              <Icon name="external" small />
            </a>
          ) : (
            <span>
              <InlineCodeText text={sourceLabel} />
            </span>
          )}
        </div>
      </div>

      <ComposerActions {...props} />
    </div>
  );
}

function DeprecationCallout({
  item,
  onSelectPrompt,
}: {
  readonly item: PromptItem;
  readonly onSelectPrompt: (slug: string) => void;
}) {
  if (item.status !== "deprecated") return null;
  const replacement = item.supersededBy;
  return (
    <div className="callout" data-testid="deprecation-callout">
      <div>
        <strong>Deprecated:</strong> {item.deprecationNote ?? "Superseded by a newer prompt."}
      </div>
      {replacement ? (
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={() => onSelectPrompt(replacement)}
        >
          Open replacement
        </button>
      ) : null}
    </div>
  );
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
    allVocabs,
    vocabPresets,
    attachedVocabs,
    docsByPath,
    pinned,
    search,
    sort,
    showDeprecated,
    renderView,
    railOpen,
    sessionDefaultsOpen,
    modKey,
    onBackToCatalog,
    onToggleRail,
    onToggleSessionDefaults,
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
    onOpenDoc,
    onBrowseVocabulary,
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
    vocabDocs: attachedVocabs,
  });
  const eff = assembled.effective;
  const filesMap = buildSourceFilesMap(
    manifest,
    item,
    attachedVocabs,
    resolveActiveRuleDocs(manifest, eff),
  );
  const visibleParams = item.params.filter((p) => p.kind !== "harness");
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
          <ComposerRail
            items={railItems}
            activeSlug={item.slug}
            search={search}
            onSearchChange={onSearchChange}
            onSelectPrompt={onSelectPrompt}
          />
        ) : null}

        <section className="composer-surface" aria-label="Prompt composer">
          <ComposerHeader
            item={item}
            isPinned={pinned.has(item.slug)}
            copiedPrompt={copiedPrompt}
            modKey={modKey}
            rawUrl={`${rawBaseUrl(manifest, eff.refPin)}/${item.primaryPath}`}
            onEditLocalPrompt={onEditLocalPrompt}
            onTogglePin={onTogglePin}
            onCopyUrl={(url) => void onCopyText(url, "Copied raw GitHub URL")}
            onCopyPrompt={handleCopyPrompt}
          />

          <DeprecationCallout item={item} onSelectPrompt={onSelectPrompt} />

          <SessionDefaultsCard
            manifest={manifest}
            item={item}
            activeProfile={activeProfile}
            effective={eff}
            open={sessionDefaultsOpen}
            onToggleOpen={onToggleSessionDefaults}
            onPatchSession={onPatchSession}
            onResetSession={onResetSession}
            onSaveSessionToProfile={onSaveSessionToProfile}
          />

          <VocabPickerCard
            allVocabs={allVocabs}
            presets={vocabPresets}
            attachedVocabs={attachedVocabs}
            outputMode={eff.outputMode}
            isExplicitSessionOverride={sessionOverrides.vocabs !== null}
            onChangeVocabs={(slugs) => onPatchSession({ vocabs: slugs })}
            onBrowseAll={onBrowseVocabulary}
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
              docsByPath={docsByPath}
              onOutputModeChange={(mode) => onPatchSession({ outputMode: mode })}
              onRenderViewChange={onRenderViewChange}
              onCopyText={onCopyText}
              onOpenDoc={onOpenDoc}
            />
          </div>
        </section>
      </div>
    </>
  );
}
