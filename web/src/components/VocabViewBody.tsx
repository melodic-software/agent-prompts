import type { AppRoute } from "../domain/routing.ts";
import type { VocabDoc, VocabDomain, VocabInspectContext } from "../domain/types.ts";
import { VocabAllListsView } from "./VocabAllListsView.tsx";
import { VocabDomainDetail } from "./VocabDomainDetail.tsx";
import { VocabDomainsLanding } from "./VocabDomainsLanding.tsx";
import { VocabGuidedFlowsView } from "./VocabGuidedFlowsView.tsx";
import { VocabInspector } from "./VocabInspector.tsx";
import { VocabPresetsView } from "./VocabPresetsView.tsx";
import type { VocabOrchestrateTarget, VocabularyViewProps } from "./vocabViewContracts.ts";

interface VocabViewBodyProps {
  readonly viewProps: VocabularyViewProps;
  readonly inspectingDoc: VocabDoc | null;
  readonly activeDomain: VocabDomain | null;
  readonly vocabBySlug: ReadonlyMap<string, VocabDoc>;
  readonly domainBySlug: ReadonlyMap<string, VocabDomain>;
  readonly domainOrder: ReadonlyMap<string, number>;
  readonly relatedGraph: ReadonlyMap<string, ReadonlySet<string>>;
  readonly domainPresetCount: number;
  readonly rawBase: string;
  readonly blobBase: string;
  readonly shareUrlFor: (route: AppRoute) => string;
  readonly nonLocalSelectedSlugs: readonly string[];
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onDrillDomain: (slug: string, subGroup?: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
  readonly onOpenRecommend: (domainSlug: string) => void;
  readonly onOpenOrchestrate?: ((target: VocabOrchestrateTarget) => void) | undefined;
}

export function VocabViewBody(props: VocabViewBodyProps) {
  const {
    viewProps,
    inspectingDoc,
    activeDomain,
    vocabBySlug,
    domainBySlug,
    domainOrder,
    relatedGraph,
    domainPresetCount,
    rawBase,
    blobBase,
    shareUrlFor,
    nonLocalSelectedSlugs,
    onInspect,
    onDrillDomain,
    onCopySingle,
    onOpenRecommend,
    onOpenOrchestrate,
  } = props;
  const { manifest, vocab } = viewProps;
  const { allVocabs, localVocabs, selectedVocabSet } = vocab;

  if (inspectingDoc) {
    return (
      <VocabInspector
        doc={inspectingDoc}
        domain={domainBySlug.get(inspectingDoc.domainSlug) ?? null}
        allVocabs={allVocabs}
        vocabBySlug={vocabBySlug}
        inspectContext={vocab.inspectContext}
        vocabMode={vocab.vocabMode}
        activeDomain={activeDomain}
        selectedVocabSet={selectedVocabSet}
        relatedGraph={relatedGraph}
        renderView={viewProps.renderView}
        rawBase={rawBase}
        blobBase={blobBase}
        shareUrlFor={shareUrlFor}
        selectedShareSlugs={nonLocalSelectedSlugs}
        docsByPath={viewProps.docsByPath}
        onBackToResults={() => vocab.setInspectingVocabId(null)}
        onBackToDomains={() => vocab.setVocabMode("domains")}
        onDrillDomain={onDrillDomain}
        onInspect={onInspect}
        onToggleSelect={vocab.toggleVocabSelection}
        onCopySingle={onCopySingle}
        onAttachSingle={(slug) => viewProps.onAttachToComposer([slug])}
        onEditLocalVocab={viewProps.onEditLocalVocab}
        onRenderViewChange={viewProps.onRenderViewChange}
        onCopyText={viewProps.onCopyText}
        tickedTerms={vocab.tickedTerms[inspectingDoc.slug] ?? []}
        onTickTerms={(ids) => vocab.setTickedTerms(inspectingDoc.slug, ids)}
        onClearTickedTerms={() => vocab.clearTickedTerms(inspectingDoc.slug)}
        onOrchestrateSelected={(doc, selectedMarkdown) =>
          onOpenOrchestrate?.({ docs: [doc], selectedMarkdown, titleLabel: doc.title })
        }
      />
    );
  }

  if (vocab.vocabMode === "flows") {
    return (
      <VocabGuidedFlowsView
        flows={manifest.vocabFlows}
        activeFlowId={vocab.activeFlowId}
        activeFlowStage={vocab.activeFlowStage}
        activeModifierIds={vocab.activeFlowModifiers}
        vocabBySlug={vocabBySlug}
        selectedVocabSet={selectedVocabSet}
        copyMode={vocab.vocabCopyMode}
        rawBase={rawBase}
        shareUrlFor={shareUrlFor}
        selectedShareSlugs={nonLocalSelectedSlugs}
        onModeChange={vocab.setVocabMode}
        onSelectFlow={vocab.setActiveFlowId}
        onSelectStage={vocab.setActiveFlowStage}
        onToggleModifier={vocab.toggleFlowModifier}
        onLoadStage={vocab.addPresetToSelection}
        onAddStage={vocab.addPresetToSelection}
        onOrchestrateStage={(docs: readonly VocabDoc[], titleLabel: string) =>
          onOpenOrchestrate?.({ docs, titleLabel })
        }
        onCopyText={viewProps.onCopyText}
        onInspect={onInspect}
      />
    );
  }

  if (vocab.vocabMode === "domains" && activeDomain) {
    return (
      <VocabDomainDetail
        domain={activeDomain}
        domains={manifest.vocabDomains}
        allVocabs={allVocabs}
        vocabBySlug={vocabBySlug}
        selectedVocabSet={selectedVocabSet}
        relatedGraph={relatedGraph}
        domainOrder={domainOrder}
        domainPresetCount={domainPresetCount}
        activeSubGroup={vocab.activeSubGroup}
        scope={vocab.vocabScope}
        onlySelected={vocab.vocabOnlySelected}
        search={vocab.vocabSearch}
        density={vocab.vocabDensity}
        rawBase={rawBase}
        shareUrlFor={shareUrlFor}
        selectedShareSlugs={nonLocalSelectedSlugs}
        onBackToDomains={() => vocab.setVocabMode("domains")}
        onDrillDomain={onDrillDomain}
        onSubGroupChange={vocab.setActiveSubGroup}
        onScopeChange={vocab.setVocabScope}
        onOnlySelectedChange={vocab.setVocabOnlySelected}
        onSearchChange={vocab.setVocabSearch}
        onDensityChange={vocab.setVocabDensity}
        onViewPresets={() => vocab.openPresetsForDomain(activeDomain.slug)}
        onOpenRecommend={onOpenRecommend}
        onToggleSelect={vocab.toggleVocabSelection}
        onInspect={onInspect}
        onCopySingle={onCopySingle}
        onCopyText={viewProps.onCopyText}
      />
    );
  }

  if (vocab.vocabMode === "domains") {
    return (
      <VocabDomainsLanding
        domains={manifest.vocabDomains}
        allVocabs={allVocabs}
        localVocabs={localVocabs}
        vocabBySlug={vocabBySlug}
        selectedVocabSet={selectedVocabSet}
        relatedGraph={relatedGraph}
        domainOrder={domainOrder}
        search={vocab.vocabSearch}
        onSearchChange={vocab.setVocabSearch}
        onDrillDomain={onDrillDomain}
        onSwitchToAll={() => vocab.setVocabMode("all")}
        onToggleSelect={vocab.toggleVocabSelection}
        onInspect={onInspect}
        onCopySingle={onCopySingle}
      />
    );
  }

  if (vocab.vocabMode === "all") {
    return (
      <VocabAllListsView
        domains={manifest.vocabDomains}
        allVocabs={allVocabs}
        localCount={localVocabs.length}
        vocabBySlug={vocabBySlug}
        selectedVocabSet={selectedVocabSet}
        relatedGraph={relatedGraph}
        domainOrder={domainOrder}
        domainFilter={vocab.allDomainFilter}
        familyFilter={vocab.vocabFamilyFilter}
        universalOnly={vocab.vocabUniversalOnly}
        scope={vocab.vocabScope}
        onlySelected={vocab.vocabOnlySelected}
        search={vocab.vocabSearch}
        sort={vocab.vocabSort}
        density={vocab.vocabDensity}
        page={vocab.vocabPage}
        shareUrlFor={shareUrlFor}
        selectedShareSlugs={nonLocalSelectedSlugs}
        onDomainFilterChange={vocab.setAllDomainFilter}
        onFamilyFilterChange={vocab.setVocabFamilyFilter}
        onUniversalOnlyChange={vocab.setVocabUniversalOnly}
        onScopeChange={vocab.setVocabScope}
        onOnlySelectedChange={vocab.setVocabOnlySelected}
        onSearchChange={vocab.setVocabSearch}
        onSortChange={vocab.setVocabSort}
        onDensityChange={vocab.setVocabDensity}
        onPageChange={vocab.setVocabPage}
        onToggleSelect={vocab.toggleVocabSelection}
        onInspect={onInspect}
        onCopySingle={onCopySingle}
        onCopyText={viewProps.onCopyText}
      />
    );
  }

  return (
    <VocabPresetsView
      domains={manifest.vocabDomains}
      allVocabs={allVocabs}
      vocabBySlug={vocabBySlug}
      domainBySlug={domainBySlug}
      allPresets={vocab.allVocabPresets}
      domainFilter={vocab.presetDomainFilter}
      presetSearch={vocab.presetSearch}
      presetType={vocab.presetType}
      activePresetId={vocab.activePresetId}
      selectedVocabSet={selectedVocabSet}
      rawBase={rawBase}
      shareUrlFor={shareUrlFor}
      onDomainFilterChange={vocab.setPresetDomainFilter}
      onPresetSearchChange={vocab.setPresetSearch}
      onPresetTypeChange={vocab.setPresetType}
      onActivePresetChange={vocab.setActivePresetId}
      onSelectPreset={vocab.addPresetToSelection}
      onAddPreset={vocab.addPresetToSelection}
      onAttachPreset={viewProps.onAttachToComposer}
      onDeleteCustomPreset={vocab.deleteCustomPreset}
      onCopyText={viewProps.onCopyText}
      onInspect={onInspect}
    />
  );
}
