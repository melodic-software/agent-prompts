import { useMemo, useRef, useState } from "react";

import { LocalPromptDialog, ShortcutsDialog } from "./components/AuxDialogs.tsx";
import { CardsView } from "./components/CardsView.tsx";
import { CatalogView } from "./components/CatalogView.tsx";
import { ComposerView } from "./components/ComposerView.tsx";
import { GuidesView } from "./components/GuidesView.tsx";
import { Header } from "./components/Header.tsx";
import { LocalVocabDialog } from "./components/LocalVocabDialog.tsx";
import { ProfileDialog } from "./components/ProfileDialog.tsx";
import { QuickPickerDialog } from "./components/QuickPickerDialog.tsx";
import { RulesView } from "./components/RulesView.tsx";
import { ToastBar } from "./components/ToastBar.tsx";
import { VocabularyView } from "./components/VocabularyView.tsx";
import { buildAssembledPrompt } from "./domain/assemble.ts";
import type { Manifest, PromptItem, VocabDoc } from "./domain/types.ts";
import rawManifest from "./generated/manifest.json";
import { scrollWindowToTop } from "./state/uiHooks.ts";
import { useAppState } from "./state/useAppState.ts";

const manifest = rawManifest as unknown as Manifest;
const IS_MAC =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || "");
const MOD_KEY = IS_MAC ? "Cmd" : "Ctrl";

interface AppMainContentProps {
  readonly app: ReturnType<typeof useAppState>;
  readonly onOpenLocalPrompt: (item: PromptItem | null) => void;
  readonly onOpenLocalVocab: (doc: VocabDoc | null) => void;
}

function AppMainContent({ app, onOpenLocalPrompt, onOpenLocalVocab }: AppMainContentProps) {
  if (app.nav === "cards") {
    return (
      <CardsView
        cards={manifest.cards}
        state={app.cards}
        buildShareUrl={app.buildShareUrlForRoute}
        onCopyText={app.copyText}
        onOpenDoc={app.openDoc}
      />
    );
  }
  if (app.nav === "rules") {
    return (
      <RulesView
        manifest={manifest}
        selectedRuleId={app.selectedRuleId}
        activeRuleSection={app.activeRuleSection}
        search={app.ruleSearch}
        renderView={app.renderView}
        refPin={app.sessionOverrides.refPin}
        docsByPath={app.docsByPath}
        pendingHash={app.pendingHash}
        buildShareUrl={app.buildShareUrlForRoute}
        onConsumeHash={app.clearPendingHash}
        onSearchChange={app.setRuleSearch}
        onSelectRule={app.setSelectedRuleId}
        onSectionChange={app.setActiveRuleSection}
        onRenderViewChange={app.setRenderView}
        onBindAction={app.applyRuleBindAction}
        onCopyText={app.copyText}
        onOpenDoc={app.openDoc}
      />
    );
  }
  if (app.nav === "vocabulary") {
    return (
      <VocabularyView
        manifest={manifest}
        vocab={app.vocab}
        renderView={app.renderView}
        refPin={app.sessionOverrides.refPin}
        docsByPath={app.docsByPath}
        pendingHash={app.pendingHash}
        buildShareUrl={app.buildShareUrlForRoute}
        onConsumeHash={app.clearPendingHash}
        onAttachToComposer={app.attachVocabsToComposer}
        onNewLocalVocab={() => onOpenLocalVocab(null)}
        onEditLocalVocab={onOpenLocalVocab}
        onRenderViewChange={app.setRenderView}
        onCopyText={app.copyText}
        onOpenDoc={app.openDoc}
      />
    );
  }
  if (app.nav === "guides") {
    return (
      <GuidesView
        manifest={manifest}
        activeGuideId={app.activeGuideId}
        activeGuideSection={app.activeGuideSection}
        search={app.guidesSearch}
        renderView={app.renderView}
        refPin={app.sessionOverrides.refPin}
        docsByPath={app.docsByPath}
        pendingHash={app.pendingHash}
        buildShareUrl={app.buildShareUrlForRoute}
        onConsumeHash={app.clearPendingHash}
        onSearchChange={app.setGuidesSearch}
        onSelectGuide={app.setActiveGuideId}
        onSectionChange={app.setActiveGuideSection}
        onRenderViewChange={app.setRenderView}
        onCopyText={app.copyText}
        onOpenDoc={app.openDoc}
      />
    );
  }
  if (app.view === "catalog") {
    return (
      <CatalogView
        prompts={app.allPrompts}
        activeProfile={app.activeProfile}
        search={app.search}
        category={app.category}
        sort={app.sort}
        showDeprecated={app.showDeprecated}
        page={app.page}
        pageSize={18}
        pinned={app.pinned}
        onSearchChange={app.setSearch}
        onCategoryChange={(cat) => {
          app.setCategory(cat);
          app.setPage(1);
        }}
        onSortChange={(s) => {
          app.setSort(s);
          app.setPage(1);
        }}
        onToggleDeprecated={() => {
          app.setShowDeprecated((v) => !v);
          app.setPage(1);
        }}
        onPageChange={app.setPage}
        onOpenPrompt={(slug) => {
          app.setSelectedSlug(slug);
          app.setView("composer");
          scrollWindowToTop();
        }}
        onTogglePin={app.togglePin}
        onQuickCopy={(item, onCopied) => {
          const { text } = buildAssembledPrompt({
            manifest,
            item,
            profile: app.activeProfile,
            overridesOn: app.overridesOn,
            sessionOverrides: app.sessionOverrides,
            paramValues: app.paramValues,
            vocabDocs: app.attachedVocabs,
          });
          void app.copyText(text, `Copied "${item.title}"`, onCopied);
        }}
        onNewLocalPrompt={() => onOpenLocalPrompt(null)}
        onClearFilters={() => {
          app.setSearch("");
          app.setCategory("All");
          app.setPage(1);
        }}
      />
    );
  }
  return (
    <ComposerView
      manifest={manifest}
      prompts={app.allPrompts}
      item={app.selectedItem}
      activeProfile={app.activeProfile}
      overridesOn={app.overridesOn}
      sessionOverrides={app.sessionOverrides}
      paramValues={app.paramValues}
      allVocabs={app.vocab.allVocabs}
      vocabPresets={app.vocab.allVocabPresets}
      attachedVocabs={app.attachedVocabs}
      docsByPath={app.docsByPath}
      pinned={app.pinned}
      search={app.search}
      sort={app.sort}
      showDeprecated={app.showDeprecated}
      renderView={app.renderView}
      railOpen={app.railOpen}
      sessionDefaultsOpen={app.sessionDefaultsOpen}
      modKey={MOD_KEY}
      buildShareUrl={app.buildShareUrlForRoute}
      onBackToCatalog={() => {
        app.setView("catalog");
        scrollWindowToTop();
      }}
      onToggleRail={() => app.setRailOpen((v) => !v)}
      onToggleSessionDefaults={app.toggleSessionDefaultsOpen}
      onSearchChange={app.setSearch}
      onSelectPrompt={app.setSelectedSlug}
      onTogglePin={app.togglePin}
      onEditLocalPrompt={onOpenLocalPrompt}
      onSetParam={app.setParam}
      onResetParams={app.resetParams}
      onPatchSession={app.patchSession}
      onResetSession={app.resetSession}
      onSaveSessionToProfile={app.saveSessionToProfile}
      onRenderViewChange={app.setRenderView}
      onCopyText={app.copyText}
      onOpenDoc={app.openDoc}
      onBrowseVocabulary={() => app.setNav("vocabulary")}
    />
  );
}

export function App() {
  const app = useAppState(manifest);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [localDialogOpen, setLocalDialogOpen] = useState(false);
  const [editingLocalPrompt, setEditingLocalPrompt] = useState<PromptItem | null>(null);
  const [localVocabDialogOpen, setLocalVocabDialogOpen] = useState(false);
  const [editingLocalVocab, setEditingLocalVocab] = useState<VocabDoc | null>(null);
  const profileTriggerRef = useRef<HTMLButtonElement>(null);

  const vocabClusters = useMemo(() => manifest.vocabDomains.map((d) => d.title), []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        nav={app.nav}
        hasCards={manifest.cards.length > 0}
        hasGuides={manifest.guides.length > 0}
        modKey={MOD_KEY}
        themeMode={app.themeMode}
        profiles={app.allProfiles}
        activeProfile={app.activeProfile}
        allVocabs={app.vocab.allVocabs}
        overridesOn={app.overridesOn}
        optInOrgAvailable={Boolean(app.optInOrgProfile)}
        optInOrgLabel={app.optInOrgProfile?.name ?? ""}
        orgOptInEnabled={app.orgOptInEnabled}
        remoteOverridesStatus={app.remoteOverridesStatus}
        remoteOverridesError={app.remoteOverridesError}
        storageWarning={app.storageWarning}
        profileTriggerRef={profileTriggerRef}
        onGoHome={() => {
          app.setNav("prompts");
          app.setView("catalog");
          scrollWindowToTop();
        }}
        onSelectNav={app.setNav}
        onOpenPicker={() => app.setPickerOpen(true)}
        onSelectProfile={app.selectProfile}
        onToggleOverrides={() => app.setOverridesOn((v) => !v)}
        onToggleOrgOptIn={app.toggleOrgOptIn}
        onRetryRemoteOverrides={app.retryRemoteOverrides}
        onOpenProfileDialog={() => setProfileDialogOpen(true)}
        onSelectTheme={app.setThemeMode}
        onOpenShortcuts={() => app.setShortcutsOpen(true)}
      />

      <main id="main-content" tabIndex={-1}>
        <AppMainContent
          app={app}
          onOpenLocalPrompt={(item) => {
            setEditingLocalPrompt(item);
            setLocalDialogOpen(true);
          }}
          onOpenLocalVocab={(doc) => {
            setEditingLocalVocab(doc);
            setLocalVocabDialogOpen(true);
          }}
        />
      </main>

      <ProfileDialog
        open={profileDialogOpen}
        profiles={app.allProfiles}
        activeProfileId={app.activeProfile.id}
        adapterSlugs={Object.keys(manifest.adapters)}
        allVocabs={app.vocab.allVocabs}
        triggerRef={profileTriggerRef}
        remoteOverridesStatus={app.remoteOverridesStatus}
        remoteOverridesError={app.remoteOverridesError}
        storageWarning={app.storageWarning}
        onClose={() => setProfileDialogOpen(false)}
        onCreateProfile={app.createProfile}
        onDuplicateProfile={app.duplicateProfile}
        onSaveProfile={app.saveProfile}
        onDeleteProfile={app.deleteProfile}
        onRetryRemoteOverrides={app.retryRemoteOverrides}
        onExportJson={app.handleExportJson}
        onImportJson={app.handleImportJson}
      />

      <LocalPromptDialog
        open={localDialogOpen}
        existing={editingLocalPrompt}
        onClose={() => setLocalDialogOpen(false)}
        onSave={app.saveLocalPrompt}
        onDelete={app.deleteLocalPrompt}
      />

      <LocalVocabDialog
        open={localVocabDialogOpen}
        existing={editingLocalVocab}
        clusters={vocabClusters}
        onClose={() => setLocalVocabDialogOpen(false)}
        onSave={app.vocab.saveLocalVocab}
        onDelete={app.vocab.deleteLocalVocab}
      />

      <QuickPickerDialog
        open={app.pickerOpen}
        prompts={app.allPrompts}
        selectedSlug={app.selectedSlug}
        inComposer={app.nav === "prompts" && app.view === "composer"}
        showDeprecated={app.showDeprecated}
        onClose={() => app.setPickerOpen(false)}
        onSelect={(slug) => {
          app.setSelectedSlug(slug);
          app.setNav("prompts");
          app.setView("composer");
        }}
      />

      <ShortcutsDialog
        open={app.shortcutsOpen}
        modKey={MOD_KEY}
        onClose={() => app.setShortcutsOpen(false)}
      />

      <ToastBar store={app.toast} />
    </>
  );
}
