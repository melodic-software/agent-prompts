import type { VocabDoc, VocabDomain, VocabInspectContext } from "../domain/types.ts";
import { VocabAllListsView } from "./VocabAllListsView.tsx";
import { VocabDomainDetail } from "./VocabDomainDetail.tsx";
import { VocabDomainsLanding } from "./VocabDomainsLanding.tsx";
import { VocabGuidedFlowsView } from "./VocabGuidedFlowsView.tsx";
import { VocabInspector } from "./VocabInspector.tsx";
import { VocabPackagesView } from "./VocabPackagesView.tsx";
import type { VocabularyViewProps } from "./VocabularyView.tsx";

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
  readonly onInspect: (slug: string, context?: VocabInspectContext | null) => void;
  readonly onDrillDomain: (slug: string, subGroup?: string) => void;
  readonly onCopySingle: (doc: VocabDoc) => void;
  readonly onCopyStageBrief: (text: string, label: string) => void;
  readonly onOpenRecommend: (domainSlug: string) => void;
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
    onInspect,
    onDrillDomain,
    onCopySingle,
    onCopyStageBrief,
    onOpenRecommend,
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
        onCopyUrl={(url) => void viewProps.onCopyText(url, "Copied raw GitHub URL")}
      />
    );
  }

  if (vocab.vocabMode === "flows") {
    return (
      <VocabGuidedFlowsView
        flows={manifest.vocabFlows}
        activeFlowId={vocab.activeFlowId}
        activeModifierIds={vocab.activeFlowModifiers}
        vocabBySlug={vocabBySlug}
        selectedVocabSet={selectedVocabSet}
        copyMode={vocab.vocabCopyMode}
        rawBase={rawBase}
        onModeChange={vocab.setVocabMode}
        onSelectFlow={vocab.setActiveFlowId}
        onToggleModifier={vocab.toggleFlowModifier}
        onLoadStage={vocab.applyPreset}
        onAddStage={vocab.addPresetToSelection}
        onCopyStageBrief={onCopyStageBrief}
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
        onBackToDomains={() => vocab.setVocabMode("domains")}
        onDrillDomain={onDrillDomain}
        onSubGroupChange={vocab.setActiveSubGroup}
        onScopeChange={vocab.setVocabScope}
        onOnlySelectedChange={vocab.setVocabOnlySelected}
        onSearchChange={vocab.setVocabSearch}
        onDensityChange={vocab.setVocabDensity}
        onViewPackages={() => vocab.openPresetsForDomain(activeDomain.slug)}
        onOpenRecommend={onOpenRecommend}
        onToggleSelect={vocab.toggleVocabSelection}
        onInspect={onInspect}
        onCopySingle={onCopySingle}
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
        scope={vocab.vocabScope}
        onlySelected={vocab.vocabOnlySelected}
        search={vocab.vocabSearch}
        sort={vocab.vocabSort}
        density={vocab.vocabDensity}
        page={vocab.vocabPage}
        onDomainFilterChange={vocab.setAllDomainFilter}
        onScopeChange={vocab.setVocabScope}
        onOnlySelectedChange={vocab.setVocabOnlySelected}
        onSearchChange={vocab.setVocabSearch}
        onSortChange={vocab.setVocabSort}
        onDensityChange={vocab.setVocabDensity}
        onPageChange={vocab.setVocabPage}
        onToggleSelect={vocab.toggleVocabSelection}
        onInspect={onInspect}
        onCopySingle={onCopySingle}
      />
    );
  }

  return (
    <VocabPackagesView
      domains={manifest.vocabDomains}
      allVocabs={allVocabs}
      vocabBySlug={vocabBySlug}
      domainBySlug={domainBySlug}
      allPresets={vocab.allVocabPresets}
      domainFilter={vocab.presetDomainFilter}
      presetSearch={vocab.presetSearch}
      presetType={vocab.presetType}
      selectedVocabSet={selectedVocabSet}
      onDomainFilterChange={vocab.setPresetDomainFilter}
      onPresetSearchChange={vocab.setPresetSearch}
      onPresetTypeChange={vocab.setPresetType}
      onSelectPackage={vocab.applyPreset}
      onAddPackage={vocab.addPresetToSelection}
      onAttachPackage={viewProps.onAttachToComposer}
      onDeleteCustomPreset={vocab.deleteCustomPreset}
      onInspect={onInspect}
    />
  );
}
