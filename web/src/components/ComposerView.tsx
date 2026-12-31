import { useMemo } from "react";

import { buildAssembledPrompt } from "../domain/assemble.ts";
import { describeOverrides } from "../domain/effectiveSettings.ts";
import { filterAndSortPrompts } from "../domain/filter.ts";
import { resolveActiveRuleDocs } from "../domain/lifecycleStages.ts";
import { describeLinkCopy } from "../domain/linkContents.ts";
import type { AppRoute } from "../domain/routing.ts";
import { buildSourceFilesMap, rawBaseUrl } from "../domain/sources.ts";
import type {
  ActiveTab,
  DocLinkTarget,
  Manifest,
  ParamValuesMap,
  Profile,
  PromptCard,
  PromptItem,
  RenderView,
  SessionOverrides,
  SortMode,
  VocabDoc,
  VocabPreset,
} from "../domain/types.ts";
import { useCopiedKey } from "../state/uiHooks.ts";
import type { useCardsState } from "../state/useCardsState.ts";
import { CardSwitches } from "./CardSwitches.tsx";
import { ComposerHeader } from "./ComposerHeader.tsx";
import { ComposerRail } from "./ComposerRail.tsx";
import { Icon } from "./Icons.tsx";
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
  readonly cards: readonly PromptCard[];
  readonly cardsState: ReturnType<typeof useCardsState>;
  readonly docsByPath: ReadonlyMap<string, DocLinkTarget>;
  readonly pinned: ReadonlySet<string>;
  readonly search: string;
  readonly sort: SortMode;
  readonly renderView: RenderView;
  readonly railOpen: boolean;
  readonly sessionDefaultsOpen: boolean;
  readonly modKey: string;
  readonly buildShareUrl?: (route: AppRoute) => string;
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
  readonly onChangeVocabs: (slugs: readonly string[]) => void;
  readonly isCopiedValue: (slug: string, name: string) => boolean;
  readonly onPromptCopied: (slug: string) => void;
  readonly onResetSession: () => void;
  readonly onSaveSessionToProfile: () => void;
  readonly onRenderViewChange: (mode: RenderView) => void;
  readonly onCopyText: (
    text: string,
    toastMessage?: string,
    onCopied?: () => void,
  ) => Promise<void>;
  readonly onOpenDoc: (tab: ActiveTab, id: string, hash?: string) => void;
  readonly onBrowseVocabulary: () => void;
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
    cards,
    cardsState,
    docsByPath,
    pinned,
    search,
    sort,
    renderView,
    railOpen,
    sessionDefaultsOpen,
    modKey,
    buildShareUrl,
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
    onChangeVocabs,
    isCopiedValue,
    onPromptCopied,
    onResetSession,
    onSaveSessionToProfile,
    onRenderViewChange,
    onCopyText,
    onOpenDoc,
    onBrowseVocabulary,
  } = props;

  const { copiedKey, markCopied } = useCopiedKey();

  const assembled = useMemo(
    () =>
      buildAssembledPrompt({
        manifest,
        item,
        profile: activeProfile,
        overridesOn,
        sessionOverrides,
        paramValues,
        vocabDocs: attachedVocabs,
        addendum: cardsState.addendum,
      }),
    [
      manifest,
      item,
      activeProfile,
      overridesOn,
      sessionOverrides,
      paramValues,
      attachedVocabs,
      cardsState.addendum,
    ],
  );
  const eff = assembled.effective;
  const activeRuleDocs = useMemo(() => resolveActiveRuleDocs(manifest, eff), [manifest, eff]);
  const filesMap = useMemo(
    () => buildSourceFilesMap(manifest, item, attachedVocabs, activeRuleDocs),
    [manifest, item, attachedVocabs, activeRuleDocs],
  );
  const visibleParams = useMemo(
    () => item.params.filter((p) => p.kind !== "harness"),
    [item.params],
  );
  const railItems = useMemo(
    () =>
      railOpen ? filterAndSortPrompts({ prompts, search, category: "All", sort, pinned }) : [],
    [railOpen, prompts, search, sort, pinned],
  );
  const attachedNonLocalSlugs = useMemo(
    () => attachedVocabs.filter((v) => !v.isLocal).map((v) => v.slug),
    [attachedVocabs],
  );
  const shareUrl = useMemo(
    () =>
      !item.isLocal && item.primaryPath && buildShareUrl
        ? buildShareUrl({ kind: "prompt", slug: item.slug, sel: attachedNonLocalSlugs })
        : "",
    [item.isLocal, item.primaryPath, item.slug, attachedNonLocalSlugs, buildShareUrl],
  );

  const { vocabs: _inLink, ...otherSettings } = sessionOverrides;
  const linkOmissions = {
    cards: cardsState.selectedSlugs.length,
    ownRules: cardsState.ownRules.included && cardsState.temporaryRules.trim() !== "",
    values: Object.values(paramValues[item.slug] ?? {}).some((value) => value.trim() !== ""),
    settings: describeOverrides({ ...otherSettings, vocabs: null }).length > 0,
    localLists: attachedVocabs.length - attachedNonLocalSlugs.length,
  };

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
            copiedKey={copiedKey}
            modKey={modKey}
            shareUrl={shareUrl}
            rawUrl={`${rawBaseUrl(manifest, eff.refPin)}/${item.primaryPath}`}
            onEditLocalPrompt={onEditLocalPrompt}
            onTogglePin={onTogglePin}
            onCopyLink={(url) =>
              void onCopyText(url, describeLinkCopy("Copied shareable link", linkOmissions), () =>
                markCopied("link"),
              )
            }
            onCopyRawUrl={(url) =>
              void onCopyText(url, "Copied raw Markdown URL", () => markCopied("raw"))
            }
            onCopyPrompt={() =>
              void onCopyText(assembled.text, undefined, () => {
                markCopied("prompt");
                onPromptCopied(item.slug);
              })
            }
          />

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

          <CardSwitches cards={cards} state={cardsState} />

          <VocabPickerCard
            allVocabs={allVocabs}
            presets={vocabPresets}
            attachedVocabs={attachedVocabs}
            outputMode={eff.outputMode}
            isExplicitSessionOverride={sessionOverrides.vocabs !== null}
            onChangeVocabs={onChangeVocabs}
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
                  isCopiedValue={isCopiedValue}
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
