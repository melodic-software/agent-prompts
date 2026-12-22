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
  const { manifest, allVocabs, localVocabs, allPresets, selectedVocabSet } = viewProps;

  if (inspectingDoc) {
    return (
      <VocabInspector
        doc={inspectingDoc}
        domain={domainBySlug.get(inspectingDoc.domainSlug) ?? null}
        allVocabs={allVocabs}
        vocabBySlug={vocabBySlug}
        domainBySlug={domainBySlug}
        inspectContext={viewProps.inspectContext}
        vocabMode={viewProps.vocabMode}
        activeDomain={activeDomain}
        selectedVocabSet={selectedVocabSet}
        relatedGraph={relatedGraph}
        renderView={viewProps.renderView}
        rawBase={rawBase}
        blobBase={blobBase}
        docsByPath={viewProps.docsByPath}
        onBackToResults={() => viewProps.onInspectVocab(null)}
        onBackToDomains={() => viewProps.onModeChange("domains")}
        onDrillDomain={onDrillDomain}
        onInspect={onInspect}
        onToggleSelect={viewProps.onToggleSelect}
        onCopySingle={onCopySingle}
        onAttachSingle={(slug) => viewProps.onAttachToComposer([slug])}
        onEditLocalVocab={viewProps.onEditLocalVocab}
        onRenderViewChange={viewProps.onRenderViewChange}
        onCopyUrl={(url) => void viewProps.onCopyText(url, "Copied raw GitHub URL")}
      />
    );
  }

  if (viewProps.vocabMode === "flows") {
    return (
      <VocabGuidedFlowsView
        flows={manifest.vocabFlows}
        activeFlowId={viewProps.activeFlowId}
        activeModifierIds={viewProps.activeFlowModifiers}
        vocabBySlug={vocabBySlug}
        domainBySlug={domainBySlug}
        selectedVocabSet={selectedVocabSet}
        copyMode={viewProps.copyMode}
        rawBase={rawBase}
        onModeChange={viewProps.onModeChange}
        onSelectFlow={viewProps.onSelectFlow}
        onToggleModifier={viewProps.onToggleFlowModifier}
        onLoadStage={viewProps.onApplyPreset}
        onAddStage={viewProps.onAddPreset}
        onCopyStageBrief={onCopyStageBrief}
        onInspect={onInspect}
      />
    );
  }

  if (viewProps.vocabMode === "domains" && activeDomain) {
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
        activeSubGroup={viewProps.activeSubGroup}
        scope={viewProps.scope}
        onlySelected={viewProps.onlySelected}
        search={viewProps.search}
        density={viewProps.density}
        onBackToDomains={() => viewProps.onModeChange("domains")}
        onDrillDomain={onDrillDomain}
        onSubGroupChange={viewProps.onSubGroupChange}
        onScopeChange={viewProps.onScopeChange}
        onOnlySelectedChange={viewProps.onOnlySelectedChange}
        onSearchChange={viewProps.onSearchChange}
        onDensityChange={viewProps.onDensityChange}
        onViewPackages={() => viewProps.onOpenPresetsForDomain(activeDomain.slug)}
        onOpenRecommend={onOpenRecommend}
        onToggleSelect={viewProps.onToggleSelect}
        onInspect={onInspect}
        onCopySingle={onCopySingle}
      />
    );
  }

  if (viewProps.vocabMode === "domains") {
    return (
      <VocabDomainsLanding
        domains={manifest.vocabDomains}
        allVocabs={allVocabs}
        localVocabs={localVocabs}
        vocabBySlug={vocabBySlug}
        selectedVocabSet={selectedVocabSet}
        relatedGraph={relatedGraph}
        domainOrder={domainOrder}
        search={viewProps.search}
        onSearchChange={viewProps.onSearchChange}
        onDrillDomain={onDrillDomain}
        onSwitchToAll={() => viewProps.onModeChange("all")}
        onToggleSelect={viewProps.onToggleSelect}
        onInspect={onInspect}
        onCopySingle={onCopySingle}
      />
    );
  }

  if (viewProps.vocabMode === "all") {
    return (
      <VocabAllListsView
        domains={manifest.vocabDomains}
        allVocabs={allVocabs}
        localCount={localVocabs.length}
        vocabBySlug={vocabBySlug}
        selectedVocabSet={selectedVocabSet}
        relatedGraph={relatedGraph}
        domainOrder={domainOrder}
        domainFilter={viewProps.allDomainFilter}
        scope={viewProps.scope}
        onlySelected={viewProps.onlySelected}
        search={viewProps.search}
        sort={viewProps.sort}
        density={viewProps.density}
        page={viewProps.page}
        onDomainFilterChange={viewProps.onAllDomainFilterChange}
        onScopeChange={viewProps.onScopeChange}
        onOnlySelectedChange={viewProps.onOnlySelectedChange}
        onSearchChange={viewProps.onSearchChange}
        onSortChange={viewProps.onSortChange}
        onDensityChange={viewProps.onDensityChange}
        onPageChange={viewProps.onPageChange}
        onToggleSelect={viewProps.onToggleSelect}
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
      allPresets={allPresets}
      domainFilter={viewProps.presetDomainFilter}
      presetSearch={viewProps.presetSearch}
      presetType={viewProps.presetType}
      selectedVocabSet={selectedVocabSet}
      onDomainFilterChange={viewProps.onPresetDomainFilterChange}
      onPresetSearchChange={viewProps.onPresetSearchChange}
      onPresetTypeChange={viewProps.onPresetTypeChange}
      onSelectPackage={viewProps.onApplyPreset}
      onAddPackage={viewProps.onAddPreset}
      onAttachPackage={viewProps.onAttachToComposer}
      onDeleteCustomPreset={viewProps.onDeleteCustomPreset}
      onInspect={onInspect}
    />
  );
}
