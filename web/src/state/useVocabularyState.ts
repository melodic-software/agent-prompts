import { useCallback, useMemo, useState } from "react";

import { normalizeFlowStage, type VocabRoute } from "../domain/routing.ts";
import type {
  Manifest,
  VocabCopyMode,
  VocabDensity,
  VocabDoc,
  VocabInspectContext,
  VocabPreset,
  VocabPresetType,
  VocabSortMode,
  VocabViewMode,
} from "../domain/types.ts";
import { resolveVocabDocs, resolveVocabSlugs } from "../domain/vocabulary.ts";
import { buildLocalVocabDoc } from "./backup.ts";
import {
  restoreAffectedItems,
  restoreMissingItem,
  scrollWindowToTop,
  toggleInSet,
  undoToast,
  useInspectorScroll,
} from "./uiHooks.ts";
import type { ShowToastFn } from "./useToast.ts";
import * as vh from "./vocabRouteMapping.ts";

export type LocalVocabPayload = Parameters<typeof buildLocalVocabDoc>[0];

const DOMAIN_DOC_PREFIX = "domain:";
const FLOW_DOC_PREFIX = "flow:";

export function useVocabularyState(options: {
  readonly manifest: Manifest;
  readonly initialLocalVocabs: readonly VocabDoc[];
  readonly initialCustomPresets: readonly VocabPreset[];
  readonly onDeleteVocabSlug?: (slug: string) => (() => void) | undefined;
  readonly showToast: ShowToastFn;
}) {
  const { manifest, initialLocalVocabs, initialCustomPresets, onDeleteVocabSlug, showToast } =
    options;

  const [selectedVocabIds, setSelectedVocabIds] = useState<readonly string[]>([]);
  const [vocabMode, setVocabModeRaw] = useState<VocabViewMode>("flows");
  const [activeFlowId, setActiveFlowIdRaw] = useState<string | null>(null);
  const [activeFlowStage, setActiveFlowStageRaw] = useState<number | null>(null);
  const [activeFlowModifiers, setActiveFlowModifiers] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [activeDomainSlug, setActiveDomainSlug] = useState<string | null>(null);
  const [allDomainFilter, setAllDomainFilterRaw] = useState<string>("all");
  const [vocabFamilyFilter, setVocabFamilyFilterRaw] = useState<string>("all");
  const [vocabUniversalOnly, setVocabUniversalOnlyRaw] = useState(false);
  const [presetDomainFilter, setPresetDomainFilterRaw] = useState<string>("all");
  const [presetSearch, setPresetSearch] = useState("");
  const [presetType, setPresetType] = useState<VocabPresetType>("all");
  const [activePresetId, setActivePresetId] = useState<string | null>(null);
  const [activeSubGroup, setActiveSubGroupRaw] = useState<string>("all");
  const [inspectingVocabId, setInspectingVocabIdRaw] = useState<string | null>(null);
  const [inspectContext, setInspectContext] = useState<VocabInspectContext | null>(null);
  const [vocabSearch, setVocabSearchRaw] = useState("");
  const [vocabScope, setVocabScopeRaw] = useState("all");
  const [vocabSort, setVocabSortRaw] = useState<VocabSortMode>("tier");
  const [vocabDensity, setVocabDensity] = useState<VocabDensity>("cards");
  const [vocabPage, setVocabPage] = useState(1);
  const [vocabOnlySelected, setVocabOnlySelectedRaw] = useState(false);
  const [vocabCopyMode, setVocabCopyMode] = useState<VocabCopyMode>("terms");
  const [localVocabs, setLocalVocabs] = useState<readonly VocabDoc[]>(initialLocalVocabs);
  const [customVocabPresets, setCustomVocabPresets] = useState<readonly VocabPreset[]>(() =>
    vh.retainValidPresets(initialCustomPresets, [...manifest.vocabularies, ...initialLocalVocabs]),
  );
  const inspectorScroll = useInspectorScroll();

  const allVocabs = useMemo<readonly VocabDoc[]>(
    () => [...manifest.vocabularies, ...localVocabs],
    [manifest.vocabularies, localVocabs],
  );
  const allVocabPresets = useMemo<readonly VocabPreset[]>(
    () => [...manifest.vocabPresets, ...customVocabPresets],
    [manifest.vocabPresets, customVocabPresets],
  );
  const selectedVocabSet = useMemo(() => new Set(selectedVocabIds), [selectedVocabIds]);
  const selectedVocabs = useMemo(
    () => resolveVocabDocs(allVocabs, selectedVocabIds),
    [allVocabs, selectedVocabIds],
  );

  const clearInspector = useCallback(
    (inspecting = false) => {
      inspectorScroll.reset(inspecting);
      if (!inspecting) setInspectingVocabIdRaw(null);
      setInspectContext(null);
    },
    [inspectorScroll.reset],
  );
  function resetPresetFilters(domain: string, presetId: string | null = null) {
    setPresetDomainFilterRaw(domain);
    setPresetSearch("");
    setPresetType("all");
    setActivePresetId(presetId);
  }
  const clearFilterFields = useCallback(
    (q = "", scope = "all", family = "all", universal = false) => {
      setVocabScopeRaw(scope);
      setVocabFamilyFilterRaw(family || "all");
      setVocabUniversalOnlyRaw(universal);
      setVocabSearchRaw(q);
      setVocabOnlySelectedRaw(false);
    },
    [],
  );
  function resetListFilters(next: vh.ListFilterReset = {}) {
    setAllDomainFilterRaw(next.domain ?? "all");
    clearFilterFields(next.q, next.scope, next.family, Boolean(next.universal));
    setVocabPage(1);
  }

  const setInspectingVocabId = useCallback(
    (slug: string | null, context?: VocabInspectContext | null) => {
      if (slug !== null) inspectorScroll.onEnter();
      setInspectingVocabIdRaw(slug);
      if (slug !== null) {
        if (context !== undefined) setInspectContext(context);
        return;
      }
      setInspectContext(null);
      inspectorScroll.onExit();
    },
    [inspectorScroll.onEnter, inspectorScroll.onExit],
  );

  function setPresetDomainFilter(domainSlug: string) {
    setPresetDomainFilterRaw(domainSlug);
    setActivePresetId(null);
  }
  const applyFlowRoute = useCallback(
    (flowId: string | null, stage: number | null) => {
      const normalized = flowId || null;
      if (normalized !== activeFlowId) {
        setActiveFlowIdRaw(normalized);
        setActiveFlowModifiers(new Set());
      }
      setActiveFlowStageRaw(normalized ? stage : null);
    },
    [activeFlowId],
  );
  const setActiveFlowId = useCallback(
    (flowId: string | null) => {
      const normalized = flowId || null;
      if (normalized !== activeFlowId) applyFlowRoute(normalized, 0);
    },
    [activeFlowId, applyFlowRoute],
  );
  const setActiveFlowStage = useCallback(
    (stage: number | null) => setActiveFlowStageRaw(normalizeFlowStage(stage)),
    [],
  );
  const toggleFlowModifier = (modifierId: string) =>
    setActiveFlowModifiers((prev) => toggleInSet(prev, modifierId));
  const enterMode = useCallback(
    (mode: VocabViewMode, domain: string | null = null, subGroup = "all") => {
      clearInspector();
      setVocabModeRaw(mode);
      setActiveDomainSlug(domain);
      setActiveSubGroupRaw(subGroup);
      setActivePresetId(null);
      setVocabPage(1);
    },
    [clearInspector],
  );
  function setVocabMode(mode: VocabViewMode) {
    enterMode(mode);
    if (mode === "flows") setActiveFlowId(null);
    if (mode === "packages") resetPresetFilters("all");
    if (mode === "domains" || mode === "all") resetListFilters();
    scrollWindowToTop();
  }
  function openPresetsForDomain(domainSlug: string) {
    enterMode("packages");
    resetPresetFilters(domainSlug);
    scrollWindowToTop();
  }
  const drillIntoDomain = useCallback(
    (slug: string | null, subGroup = "all") => {
      enterMode("domains", slug, subGroup);
      clearFilterFields();
    },
    [enterMode, clearFilterFields],
  );

  function applyVocabRoute(route: VocabRoute) {
    setSelectedVocabIds((prev) => vh.mergeRouteSelection(prev, allVocabs, route.sel));
    vh.applyVocabRouteKind(route, {
      enterMode,
      clearInspector,
      setInspectingVocabIdRaw,
      drillIntoDomain,
      applyFlowRoute,
      resetListFilters,
      resetPresetFilters,
    });
  }

  const openVocabDoc = useCallback(
    (id: string, hash?: string) => {
      if (id === "__flows__" || id.startsWith(FLOW_DOC_PREFIX)) {
        const requestedFlowId = id.startsWith(FLOW_DOC_PREFIX)
          ? id.slice(FLOW_DOC_PREFIX.length)
          : hash;
        enterMode("flows");
        const matched =
          Boolean(requestedFlowId) && manifest.vocabFlows.some((f) => f.id === requestedFlowId);
        setActiveFlowId(matched && requestedFlowId ? requestedFlowId : null);
        return;
      }
      if (id === "__index__") return drillIntoDomain(null);
      if (id.startsWith(DOMAIN_DOC_PREFIX)) {
        return drillIntoDomain(id.slice(DOMAIN_DOC_PREFIX.length));
      }
      setInspectingVocabId(id, null);
    },
    [manifest.vocabFlows, drillIntoDomain, enterMode, setActiveFlowId, setInspectingVocabId],
  );

  const withPageReset =
    <T>(setter: (value: T) => void) =>
    (value: T) => {
      setter(value);
      setVocabPage(1);
    };
  const setVocabSearch = withPageReset(setVocabSearchRaw);
  const setActiveSubGroup = withPageReset(setActiveSubGroupRaw);
  const setVocabScope = withPageReset(setVocabScopeRaw);
  const setVocabFamilyFilter = withPageReset(setVocabFamilyFilterRaw);
  const setVocabUniversalOnly = withPageReset(setVocabUniversalOnlyRaw);
  const setVocabSort = withPageReset(setVocabSortRaw);
  const setVocabOnlySelected = withPageReset(setVocabOnlySelectedRaw);

  function setAllDomainFilter(domainSlug: string) {
    setAllDomainFilterRaw(domainSlug);
    setVocabScopeRaw("all");
    setVocabPage(1);
  }
  const toggleVocabSelection = (slug: string) =>
    setSelectedVocabIds((prev) => vh.toggleSlugInList(prev, slug));
  function clearVocabSelection() {
    if (selectedVocabIds.length === 0) return;
    const prevIds = selectedVocabIds;
    const prevOnly = vocabOnlySelected;
    setSelectedVocabIds([]);
    setVocabOnlySelectedRaw(false);
    showToast(
      `Cleared ${vh.pluralizeSlices(prevIds.length)}`,
      undoToast(() => {
        setSelectedVocabIds(prevIds);
        setVocabOnlySelectedRaw(prevOnly);
      }),
    );
  }
  const addToSelection = (slugs: readonly string[]) =>
    setSelectedVocabIds((prev) => vh.appendUniqueSlugs(prev, slugs));
  function applySelection(slugs: readonly string[], additive: boolean): number {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    if (additive) addToSelection(valid);
    else setSelectedVocabIds(valid);
    const known = additive ? new Set(selectedVocabIds) : new Set<string>();
    return valid.filter((slug) => !known.has(slug)).length;
  }
  function applyPreset(slugs: readonly string[], presetName?: string) {
    const count = applySelection(slugs, false);
    if (presetName) showToast(`Selected "${presetName}" (${vh.pluralizeSlices(count)})`);
  }
  function addPresetToSelection(slugs: readonly string[], presetName?: string) {
    const count = applySelection(slugs, true);
    const slices = vh.pluralizeSlices(count);
    const label = presetName ? `"${presetName}" (${slices})` : slices;
    showToast(`Added ${label} to selection`);
  }
  function applyImportedSlugs(slugs: readonly string[], additive = false) {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    if (valid.length === 0) return;
    const count = applySelection(valid, additive);
    showToast(`${additive ? "Added" : "Selected"} ${vh.pluralizeSlices(count, "imported")}`);
  }

  function saveLocalVocab(payload: LocalVocabPayload) {
    const { doc, isNew } = buildLocalVocabDoc(payload);
    if (isNew) {
      setLocalVocabs((prev) => [...prev, doc]);
      addToSelection([doc.slug]);
    } else setLocalVocabs((prev) => prev.map((item) => (item.slug === doc.slug ? doc : item)));
    setInspectingVocabId(doc.slug, null);
    showToast(`Saved local vocabulary "${doc.title}"`);
  }

  function restoreLocalFilters(prevDomain: string, prevFamily: string) {
    if (prevDomain === "local") setAllDomainFilterRaw("local");
    if (prevFamily === "local") setVocabFamilyFilterRaw("local");
  }

  function deleteLocalVocab(slug: string) {
    const deleted = localVocabs.find((item) => item.slug === slug);
    const wasSelected = selectedVocabIds.includes(slug);
    const affected = customVocabPresets.filter((p) => p.slugs.includes(slug));
    const wasInspecting = inspectingVocabId === slug;
    const prevDomain = allDomainFilter;
    const prevFamily = vocabFamilyFilter;
    const nextLocal = localVocabs.filter((item) => item.slug !== slug);
    setLocalVocabs(nextLocal);
    if (nextLocal.length === 0) {
      setAllDomainFilterRaw(vh.clearIfLocal);
      setVocabFamilyFilterRaw(vh.clearIfLocal);
    }
    setSelectedVocabIds((prev) => prev.filter((id) => id !== slug));
    setCustomVocabPresets((prev) => vh.removeSlugFromPresets(prev, slug));
    const restoreExternal = onDeleteVocabSlug?.(slug);
    if (wasInspecting) setInspectingVocabId(null);
    const undo = deleted
      ? undoToast(() => {
          setLocalVocabs((p) => restoreMissingItem(p, deleted, (i) => i.slug === deleted.slug));
          if (wasSelected) addToSelection([deleted.slug]);
          setCustomVocabPresets((prev) => restoreAffectedItems(prev, affected));
          restoreExternal?.();
          restoreLocalFilters(prevDomain, prevFamily);
          if (wasInspecting) setInspectingVocabIdRaw(deleted.slug);
        })
      : undefined;
    const msg = deleted
      ? `Deleted local vocabulary "${deleted.title}"`
      : "Local vocabulary deleted";
    showToast(msg, undo);
  }

  function saveCustomPreset(name: string, slugs: readonly string[]) {
    const cleanName = name.trim();
    const validSlugs = resolveVocabSlugs(allVocabs, slugs);
    if (!cleanName || validSlugs.length === 0) return;
    setCustomVocabPresets((prev) => [...prev, vh.createCustomPreset(cleanName, validSlugs)]);
    showToast(`Saved preset "${cleanName}"`);
  }

  function deleteCustomPreset(id: string) {
    const deleted = customVocabPresets.find((p) => p.id === id);
    setCustomVocabPresets((prev) => prev.filter((p) => p.id !== id));
    if (activePresetId === id) setActivePresetId(null);
    const restore = (p: readonly VocabPreset[]) =>
      deleted ? restoreMissingItem(p, deleted, (x) => x.id === deleted.id) : [...p];
    const undo = deleted ? undoToast(() => setCustomVocabPresets(restore)) : undefined;
    showToast(deleted ? `Deleted preset "${deleted.name}"` : "Saved preset deleted", undo);
  }

  function importVocabBackup(
    nextLocal?: readonly VocabDoc[],
    nextPresets?: readonly VocabPreset[],
  ) {
    const merged = Array.isArray(nextLocal) ? nextLocal : localVocabs;
    if (Array.isArray(nextLocal)) setLocalVocabs(nextLocal);
    if (Array.isArray(nextPresets)) {
      setCustomVocabPresets(
        vh.retainValidPresets(nextPresets, [...manifest.vocabularies, ...merged]),
      );
    }
  }

  const currentVocabRoute = vh.deriveVocabRoute({
    allVocabs,
    vocabMode,
    inspectingVocabId,
    activeDomainSlug,
    activeFlowId,
    activeFlowStage,
    vocabSearch,
    vocabScope,
    vocabFamilyFilter,
    vocabUniversalOnly,
    allDomainFilter,
    activePresetId,
    presetDomainFilter,
    selectedVocabIds,
  });

  return {
    selectedVocabIds,
    selectedVocabSet,
    selectedVocabs,
    vocabMode,
    setVocabMode,
    activeFlowId,
    setActiveFlowId,
    activeFlowStage,
    setActiveFlowStage,
    activeFlowModifiers,
    toggleFlowModifier,
    activeDomainSlug,
    drillIntoDomain,
    allDomainFilter,
    setAllDomainFilter,
    vocabFamilyFilter,
    setVocabFamilyFilter,
    vocabUniversalOnly,
    setVocabUniversalOnly,
    presetDomainFilter,
    setPresetDomainFilter,
    presetSearch,
    setPresetSearch,
    presetType,
    setPresetType,
    activePresetId,
    setActivePresetId,
    openPresetsForDomain,
    applyVocabRoute,
    currentVocabRoute,
    activeSubGroup,
    setActiveSubGroup,
    inspectingVocabId,
    inspectContext,
    setInspectingVocabId,
    openVocabDoc,
    vocabSearch,
    setVocabSearch,
    vocabScope,
    setVocabScope,
    vocabSort,
    setVocabSort,
    vocabDensity,
    setVocabDensity,
    vocabPage,
    setVocabPage,
    vocabOnlySelected,
    setVocabOnlySelected,
    vocabCopyMode,
    setVocabCopyMode,
    localVocabs,
    customVocabPresets,
    allVocabs,
    allVocabPresets,
    toggleVocabSelection,
    clearVocabSelection,
    applyPreset,
    addPresetToSelection,
    applyImportedSlugs,
    saveLocalVocab,
    deleteLocalVocab,
    saveCustomPreset,
    deleteCustomPreset,
    importVocabBackup,
  };
}
