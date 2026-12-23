import { useMemo, useState } from "react";

import { LocalPromptDialog, QuickPickerDialog, ShortcutsDialog } from "./components/AuxDialogs.tsx";
import { CatalogView } from "./components/CatalogView.tsx";
import { ComposerView } from "./components/ComposerView.tsx";
import { GuidesView } from "./components/GuidesView.tsx";
import { Header } from "./components/Header.tsx";
import { LocalVocabDialog } from "./components/LocalVocabDialog.tsx";
import { ProfileDialog } from "./components/ProfileDialog.tsx";
import { RulesView } from "./components/RulesView.tsx";
import { VocabularyView } from "./components/VocabularyView.tsx";
import { buildAssembledPrompt } from "./domain/assemble.ts";
import type { Manifest, PromptItem, VocabDoc } from "./domain/types.ts";
import rawManifest from "./generated/manifest.json";
import { useAppState } from "./state/useAppState.ts";

const manifest = rawManifest as unknown as Manifest;
const IS_MAC =
  typeof navigator !== "undefined" &&
  /Mac|iPhone|iPad/i.test(navigator.platform || navigator.userAgent || "");
const MOD_KEY = IS_MAC ? "Cmd" : "Ctrl";

export function App() {
  const app = useAppState(manifest);
  const [profileDialogOpen, setProfileDialogOpen] = useState(false);
  const [localDialogOpen, setLocalDialogOpen] = useState(false);
  const [editingLocalPrompt, setEditingLocalPrompt] = useState<PromptItem | null>(null);
  const [localVocabDialogOpen, setLocalVocabDialogOpen] = useState(false);
  const [editingLocalVocab, setEditingLocalVocab] = useState<VocabDoc | null>(null);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const vocabClusters = useMemo(() => manifest.vocabDomains.map((d) => d.title), []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <Header
        nav={app.nav}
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
        onGoHome={() => {
          app.setNav("prompts");
          app.setView("catalog");
        }}
        onSelectNav={app.setNav}
        onOpenPicker={() => app.setPickerOpen(true)}
        onSelectProfile={app.selectProfile}
        onToggleOverrides={() => app.setOverridesOn((v) => !v)}
        onToggleOrgOptIn={app.toggleOrgOptIn}
        onOpenProfileDialog={() => setProfileDialogOpen(true)}
        onSelectTheme={app.setThemeMode}
        onOpenShortcuts={() => setShortcutsOpen(true)}
      />

      <main id="main-content" tabIndex={-1}>
        {app.nav === "rules" ? (
          <RulesView
            manifest={manifest}
            selectedRuleId={app.selectedRuleId}
            search={app.ruleSearch}
            renderView={app.renderView}
            refPin={app.sessionOverrides.refPin}
            docsByPath={app.docsByPath}
            pendingHash={app.pendingHash}
            onConsumeHash={app.clearPendingHash}
            onSearchChange={app.setRuleSearch}
            onSelectRule={app.setSelectedRuleId}
            onRenderViewChange={app.setRenderView}
            onBindAction={app.applyRuleBindAction}
            onCopyText={app.copyText}
            onOpenDoc={app.openDoc}
          />
        ) : app.nav === "vocabulary" ? (
          <VocabularyView
            manifest={manifest}
            allVocabs={app.vocab.allVocabs}
            localVocabs={app.vocab.localVocabs}
            allPresets={app.vocab.allVocabPresets}
            selectedVocabSet={app.vocab.selectedVocabSet}
            selectedVocabs={app.vocab.selectedVocabs}
            vocabMode={app.vocab.vocabMode}
            activeFlowId={app.vocab.activeFlowId}
            activeFlowModifiers={app.vocab.activeFlowModifiers}
            activeDomainSlug={app.vocab.activeDomainSlug}
            allDomainFilter={app.vocab.allDomainFilter}
            presetDomainFilter={app.vocab.presetDomainFilter}
            presetSearch={app.vocab.presetSearch}
            presetType={app.vocab.presetType}
            activeSubGroup={app.vocab.activeSubGroup}
            inspectingVocabId={app.vocab.inspectingVocabId}
            inspectContext={app.vocab.inspectContext}
            search={app.vocab.vocabSearch}
            scope={app.vocab.vocabScope}
            sort={app.vocab.vocabSort}
            density={app.vocab.vocabDensity}
            page={app.vocab.vocabPage}
            onlySelected={app.vocab.vocabOnlySelected}
            copyMode={app.vocab.vocabCopyMode}
            renderView={app.renderView}
            refPin={app.sessionOverrides.refPin}
            docsByPath={app.docsByPath}
            pendingHash={app.pendingHash}
            onConsumeHash={app.clearPendingHash}
            onModeChange={app.vocab.setVocabMode}
            onSelectFlow={app.vocab.setActiveFlowId}
            onToggleFlowModifier={app.vocab.toggleFlowModifier}
            onDrillDomain={app.vocab.drillIntoDomain}
            onAllDomainFilterChange={app.vocab.setAllDomainFilter}
            onPresetDomainFilterChange={app.vocab.setPresetDomainFilter}
            onPresetSearchChange={app.vocab.setPresetSearch}
            onPresetTypeChange={app.vocab.setPresetType}
            onOpenPresetsForDomain={app.vocab.openPresetsForDomain}
            onSubGroupChange={app.vocab.setActiveSubGroup}
            onInspectVocab={app.vocab.setInspectingVocabId}
            onSearchChange={app.vocab.setVocabSearch}
            onScopeChange={app.vocab.setVocabScope}
            onSortChange={app.vocab.setVocabSort}
            onDensityChange={app.vocab.setVocabDensity}
            onPageChange={app.vocab.setVocabPage}
            onOnlySelectedChange={app.vocab.setVocabOnlySelected}
            onCopyModeChange={app.vocab.setVocabCopyMode}
            onToggleSelect={app.vocab.toggleVocabSelection}
            onClearSelection={app.vocab.clearVocabSelection}
            onApplyPreset={app.vocab.applyPreset}
            onAddPreset={app.vocab.addPresetToSelection}
            onApplyImportedSlugs={app.vocab.applyImportedSlugs}
            onSaveCustomPreset={app.vocab.saveCustomPreset}
            onDeleteCustomPreset={app.vocab.deleteCustomPreset}
            onAttachToComposer={app.attachVocabsToComposer}
            onNewLocalVocab={() => {
              setEditingLocalVocab(null);
              setLocalVocabDialogOpen(true);
            }}
            onEditLocalVocab={(doc) => {
              setEditingLocalVocab(doc);
              setLocalVocabDialogOpen(true);
            }}
            onRenderViewChange={app.setRenderView}
            onCopyText={app.copyText}
            onOpenDoc={app.openDoc}
          />
        ) : app.nav === "guides" ? (
          <GuidesView
            manifest={manifest}
            activeGuideId={app.activeGuideId}
            search={app.guidesSearch}
            renderView={app.renderView}
            refPin={app.sessionOverrides.refPin}
            docsByPath={app.docsByPath}
            pendingHash={app.pendingHash}
            onConsumeHash={app.clearPendingHash}
            onSearchChange={app.setGuidesSearch}
            onSelectGuide={app.setActiveGuideId}
            onRenderViewChange={app.setRenderView}
            onCopyText={app.copyText}
            onOpenDoc={app.openDoc}
          />
        ) : app.view === "catalog" ? (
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
            onSearchChange={(val) => {
              app.setSearch(val);
              app.setPage(1);
            }}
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
            onNewLocalPrompt={() => {
              setEditingLocalPrompt(null);
              setLocalDialogOpen(true);
            }}
            onClearFilters={() => {
              app.setSearch("");
              app.setCategory("All");
              app.setPage(1);
            }}
          />
        ) : (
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
            onBackToCatalog={() => app.setView("catalog")}
            onToggleRail={() => app.setRailOpen((v) => !v)}
            onToggleSessionDefaults={app.toggleSessionDefaultsOpen}
            onSearchChange={app.setSearch}
            onSelectPrompt={app.setSelectedSlug}
            onTogglePin={app.togglePin}
            onEditLocalPrompt={(item) => {
              setEditingLocalPrompt(item);
              setLocalDialogOpen(true);
            }}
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
        )}
      </main>

      <ProfileDialog
        open={profileDialogOpen}
        profiles={app.allProfiles}
        activeProfileId={app.activeProfile.id}
        adapterSlugs={Object.keys(manifest.adapters)}
        allVocabs={app.vocab.allVocabs}
        onClose={() => setProfileDialogOpen(false)}
        onCreateProfile={app.createProfile}
        onDuplicateProfile={app.duplicateProfile}
        onSaveProfile={app.saveProfile}
        onDeleteProfile={app.deleteProfile}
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
        open={shortcutsOpen}
        modKey={MOD_KEY}
        onClose={() => setShortcutsOpen(false)}
      />

      <div
        className={`toast ${app.toast.visible ? "show" : ""}`}
        role="status"
        aria-live="polite"
        onMouseEnter={app.toast.onMouseEnter}
        onMouseLeave={app.toast.onMouseLeave}
      >
        {app.toast.message}
      </div>
    </>
  );
}
