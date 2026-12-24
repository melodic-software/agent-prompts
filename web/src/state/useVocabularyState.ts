import { useCallback, useMemo, useState } from "react";

import type { AppRoute } from "../domain/routing.ts";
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
import { migrateVocabSlugs, resolveVocabDocs, resolveVocabSlugs } from "../domain/vocabulary.ts";
import { buildLocalVocabDoc, makeLocalId } from "./backup.ts";
import {
  restoreAffectedItems,
  restoreMissingItem,
  scrollWindowToTop,
  toggleInSet,
  undoToast,
  useInspectorScroll,
} from "./uiHooks.ts";
import type { ShowToastFn } from "./useToast.ts";
import { deriveVocabRoute } from "./useUrlSync.ts";

export type LocalVocabPayload = Parameters<typeof buildLocalVocabDoc>[0];

function retainValidPresets(
  presets: readonly VocabPreset[],
  vocabs: readonly VocabDoc[],
): VocabPreset[] {
  const validSlugs = new Set(vocabs.map((v) => v.slug));
  return presets
    .map((preset) => ({ ...preset, slugs: migrateVocabSlugs(preset.slugs, validSlugs) }))
    .filter((preset) => preset.slugs.length > 0);
}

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
  const [activeFlowId, setActiveFlowIdRaw] = useState<string>(manifest.vocabFlows[0]?.id ?? "");
  const [activeFlowModifiers, setActiveFlowModifiers] = useState<ReadonlySet<string>>(
    () => new Set(),
  );
  const [activeDomainSlug, setActiveDomainSlug] = useState<string | null>(null);
  const [allDomainFilter, setAllDomainFilterRaw] = useState<string>("all");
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
    retainValidPresets(initialCustomPresets, [...manifest.vocabularies, ...initialLocalVocabs]),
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
  function resetListFilters(q = "", scope = "all", domain = "all") {
    setAllDomainFilterRaw(domain);
    setVocabScopeRaw(scope);
    setVocabSearchRaw(q);
    setVocabOnlySelectedRaw(false);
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
  const setActiveFlowId = useCallback(
    (flowId: string) => {
      if (flowId === activeFlowId) return;
      setActiveFlowIdRaw(flowId);
      setActiveFlowModifiers(new Set());
    },
    [activeFlowId],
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
      setVocabScopeRaw("all");
      setVocabSearchRaw("");
      setVocabOnlySelectedRaw(false);
    },
    [enterMode],
  );

  function hydrateRouteSelection(sel: readonly string[]) {
    if (sel.length === 0) return;
    const valid = resolveVocabSlugs(allVocabs, sel);
    if (valid.length === 0) return;
    setSelectedVocabIds((prev) =>
      Array.from(new Set([...valid, ...prev.filter((id) => id.startsWith("local-"))])),
    );
  }

  function applyVocabKind(route: AppRoute) {
    if (route.kind === "vocab-flows") {
      enterMode("flows");
      const nextFlow = route.flowId ?? manifest.vocabFlows[0]?.id ?? "";
      if (nextFlow) setActiveFlowId(nextFlow);
    } else if (route.kind === "vocab-domains") {
      drillIntoDomain(route.domainSlug);
    } else if (route.kind === "vocab-slice") {
      enterMode("domains", route.domainSlug);
      clearInspector(true);
      setInspectingVocabIdRaw(route.sliceSlug);
    } else if (route.kind === "vocab-lists") {
      enterMode("all");
      resetListFilters(route.q, route.scope, route.domain);
    } else if (route.kind === "vocab-presets") {
      enterMode("packages");
      resetPresetFilters(route.domain, route.presetId);
    }
  }

  function applyVocabRoute(route: AppRoute) {
    if (!route.kind.startsWith("vocab-")) return;
    if ("sel" in route) hydrateRouteSelection(route.sel);
    applyVocabKind(route);
  }

  const openVocabDoc = useCallback(
    (id: string, hash?: string) => {
      if (id === "__flows__") {
        enterMode("flows");
        if (hash && manifest.vocabFlows.some((f) => f.id === hash)) setActiveFlowId(hash);
        return;
      }
      if (id === "__index__") return drillIntoDomain(null);
      if (id.startsWith("domain:")) return drillIntoDomain(id.slice("domain:".length));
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
  const setVocabSort = withPageReset(setVocabSortRaw);
  const setVocabOnlySelected = withPageReset(setVocabOnlySelectedRaw);

  function setAllDomainFilter(domainSlug: string) {
    setAllDomainFilterRaw(domainSlug);
    setVocabScopeRaw("all");
    setVocabPage(1);
  }
  function toggleVocabSelection(slug: string) {
    setSelectedVocabIds((prev) =>
      prev.includes(slug) ? prev.filter((id) => id !== slug) : [...prev, slug],
    );
  }
  function clearVocabSelection() {
    if (selectedVocabIds.length === 0) return;
    const prevIds = selectedVocabIds;
    const prevOnly = vocabOnlySelected;
    setSelectedVocabIds([]);
    setVocabOnlySelectedRaw(false);
    showToast(
      `Cleared ${prevIds.length} slice${prevIds.length === 1 ? "" : "s"}`,
      undoToast(() => {
        setSelectedVocabIds(prevIds);
        setVocabOnlySelectedRaw(prevOnly);
      }),
    );
  }
  const addToSelection = (slugs: readonly string[]) =>
    setSelectedVocabIds((prev) => Array.from(new Set([...prev, ...slugs])));
  function applySelection(slugs: readonly string[], additive: boolean): number {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    if (additive) addToSelection(valid);
    else setSelectedVocabIds(valid);
    return valid.length;
  }
  function applyPreset(slugs: readonly string[], presetName?: string) {
    const count = applySelection(slugs, false);
    if (presetName) showToast(`Selected "${presetName}" (${count} slices)`);
  }
  function addPresetToSelection(slugs: readonly string[], presetName?: string) {
    const count = applySelection(slugs, true);
    showToast(
      presetName
        ? `Added "${presetName}" (${count} slices) to selection`
        : `Added ${count} slices to selection`,
    );
  }
  function applyImportedSlugs(slugs: readonly string[], additive = false) {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    if (valid.length === 0) return;
    applySelection(valid, additive);
    showToast(
      `${additive ? "Added" : "Selected"} ${valid.length} imported slice${valid.length === 1 ? "" : "s"}`,
    );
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

  function deleteLocalVocab(slug: string) {
    const deleted = localVocabs.find((item) => item.slug === slug);
    const wasSelected = selectedVocabIds.includes(slug);
    const affectedPresets = customVocabPresets.filter((p) => p.slugs.includes(slug));
    const wasInspecting = inspectingVocabId === slug;
    const prevFilter = allDomainFilter;
    const nextLocal = localVocabs.filter((item) => item.slug !== slug);
    setLocalVocabs(nextLocal);
    if (nextLocal.length === 0) setAllDomainFilterRaw((prev) => (prev === "local" ? "all" : prev));
    setSelectedVocabIds((prev) => prev.filter((id) => id !== slug));
    setCustomVocabPresets((prev) =>
      prev
        .map((p) => ({ ...p, slugs: p.slugs.filter((s) => s !== slug) }))
        .filter((p) => p.slugs.length > 0),
    );
    const restoreExternal = onDeleteVocabSlug?.(slug);
    if (wasInspecting) setInspectingVocabId(null);
    const restore = deleted
      ? undoToast(() => {
          setLocalVocabs((p) => restoreMissingItem(p, deleted, (i) => i.slug === deleted.slug));
          if (wasSelected) addToSelection([deleted.slug]);
          setCustomVocabPresets((prev) => restoreAffectedItems(prev, affectedPresets));
          restoreExternal?.();
          if (prevFilter === "local") setAllDomainFilterRaw("local");
          if (wasInspecting) setInspectingVocabIdRaw(deleted.slug);
        })
      : undefined;
    showToast(
      deleted ? `Deleted local vocabulary "${deleted.title}"` : "Local vocabulary deleted",
      restore,
    );
  }

  function saveCustomPreset(name: string, slugs: readonly string[]) {
    const cleanName = name.trim();
    const validSlugs = resolveVocabSlugs(allVocabs, slugs);
    if (!cleanName || validSlugs.length === 0) return;
    const plural = validSlugs.length === 1 ? "" : "s";
    setCustomVocabPresets((prev) => [
      ...prev,
      {
        id: makeLocalId("custom", cleanName, "package"),
        name: cleanName,
        summary: `${validSlugs.length} saved domain slice${plural}`,
        slugs: validSlugs,
        domainSlug: null,
        isCustom: true,
      },
    ]);
    showToast(`Saved preset "${cleanName}"`);
  }

  function deleteCustomPreset(id: string) {
    const deleted = customVocabPresets.find((p) => p.id === id);
    setCustomVocabPresets((prev) => prev.filter((p) => p.id !== id));
    if (activePresetId === id) setActivePresetId(null);
    const undo = deleted
      ? undoToast(() =>
          setCustomVocabPresets((p) => restoreMissingItem(p, deleted, (x) => x.id === deleted.id)),
        )
      : undefined;
    showToast(deleted ? `Deleted preset "${deleted.name}"` : "Saved preset deleted", undo);
  }

  function importVocabBackup(
    nextLocalVocabs?: readonly VocabDoc[],
    nextCustomPresets?: readonly VocabPreset[],
  ) {
    const mergedLocals = Array.isArray(nextLocalVocabs) ? nextLocalVocabs : localVocabs;
    if (Array.isArray(nextLocalVocabs)) setLocalVocabs(nextLocalVocabs);
    if (Array.isArray(nextCustomPresets)) {
      setCustomVocabPresets(
        retainValidPresets(nextCustomPresets, [...manifest.vocabularies, ...mergedLocals]),
      );
    }
  }

  const currentVocabRoute = deriveVocabRoute({
    allVocabs,
    vocabMode,
    inspectingVocabId,
    activeDomainSlug,
    activeFlowId,
    vocabSearch,
    vocabScope,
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
    activeFlowModifiers,
    toggleFlowModifier,
    activeDomainSlug,
    drillIntoDomain,
    allDomainFilter,
    setAllDomainFilter,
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
