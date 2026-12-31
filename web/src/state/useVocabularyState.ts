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
import { scrollWindowToTop, toggleInSet, useInspectorScroll } from "./uiHooks.ts";
import { withoutDefaultVocab } from "./useProfilesState.ts";
import type { ShowToastFn } from "./useToast.ts";
import type { useWork } from "./useWork.ts";
import * as vh from "./vocabRouteMapping.ts";

export type LocalVocabPayload = Parameters<typeof buildLocalVocabDoc>[0];

const DOMAIN_DOC_PREFIX = "domain:";
const FLOW_DOC_PREFIX = "flow:";

export function useVocabularyState(options: {
  readonly manifest: Manifest;
  readonly session: ReturnType<typeof useWork>;
  readonly showToast: ShowToastFn;
}) {
  const {
    manifest,
    session: { store, work },
    showToast,
  } = options;
  const { selectedVocabSlugs: selectedVocabIds, localVocabs, vocabCopyMode, tickedTerms } = work;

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
  const inspectorScroll = useInspectorScroll();

  const allVocabs = useMemo<readonly VocabDoc[]>(
    () => [...manifest.vocabularies, ...localVocabs],
    [manifest.vocabularies, localVocabs],
  );
  const customVocabPresets = useMemo(
    () => vh.retainValidPresets(work.customVocabPresets, allVocabs),
    [work.customVocabPresets, allVocabs],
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
    if (mode === "presets") resetPresetFilters("all");
    if (mode === "domains" || mode === "all") resetListFilters();
    scrollWindowToTop();
  }
  function openPresetsForDomain(domainSlug: string) {
    enterMode("presets");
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
    store.set("selectedVocabSlugs", (prev) => vh.toggleSlugInList(prev, slug));
  function clearVocabSelection() {
    store.step(`Cleared ${vh.pluralizeSlices(selectedVocabIds.length)}`, () => {
      store.set("selectedVocabSlugs", (prev) => (prev.length > 0 ? [] : prev));
    });
    setVocabOnlySelectedRaw(false);
  }
  function addToSelection(slugs: readonly string[]): number {
    const known = new Set(selectedVocabIds);
    const added = resolveVocabSlugs(allVocabs, slugs).filter((slug) => !known.has(slug));
    store.set("selectedVocabSlugs", (prev) => vh.appendUniqueSlugs(prev, added));
    return added.length;
  }
  function addPresetToSelection(slugs: readonly string[], presetName?: string) {
    const slices = vh.pluralizeSlices(addToSelection(slugs));
    showToast(`Added ${presetName ? `"${presetName}" (${slices})` : slices} to selection`);
  }
  function applyImportedSlugs(slugs: readonly string[], additive = false) {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    if (valid.length === 0) return;
    if (additive || selectedVocabIds.length === 0) {
      const slices = vh.pluralizeSlices(addToSelection(valid), "imported");
      showToast(`${additive ? "Added" : "Selected"} ${slices}`);
      return;
    }
    store.step(`Replaced the selection by ${vh.pluralizeSlices(valid.length, "imported")}`, () =>
      store.set("selectedVocabSlugs", valid),
    );
  }

  const setTickedTerms = (slug: string, ids: readonly string[]) =>
    store.set("tickedTerms", ({ [slug]: _previous, ...others }) =>
      ids.length > 0 ? { ...others, [slug]: ids } : others,
    );
  function clearTickedTerms(slug: string) {
    const count = tickedTerms[slug]?.length ?? 0;
    store.step(`Cleared ${count} selected term${count === 1 ? "" : "s"}`, () =>
      setTickedTerms(slug, []),
    );
  }

  function saveLocalVocab(payload: LocalVocabPayload) {
    const { doc, isNew } = buildLocalVocabDoc(payload);
    const message = `Saved local vocabulary "${doc.title}"`;
    if (isNew) {
      store.set("localVocabs", (prev) => [...prev, doc]);
      store.set("selectedVocabSlugs", (prev) => vh.appendUniqueSlugs(prev, [doc.slug]));
      showToast(message);
    } else {
      store.step(message, () =>
        store.set("localVocabs", (prev) =>
          prev.map((item) => (item.slug === doc.slug ? doc : item)),
        ),
      );
    }
    setInspectingVocabId(doc.slug, null);
  }

  function deleteLocalVocab(slug: string) {
    const title = localVocabs.find((item) => item.slug === slug)?.title ?? slug;
    const without = (slugs: readonly string[]) =>
      slugs.includes(slug) ? slugs.filter((item) => item !== slug) : slugs;
    store.step(`Deleted local vocabulary "${title}"`, () => {
      store.set("localVocabs", (prev) => prev.filter((item) => item.slug !== slug));
      store.set("selectedVocabSlugs", without);
      store.set("customVocabPresets", (prev) => vh.removeSlugFromPresets(prev, slug));
      store.set("universalProfile", (prev) => withoutDefaultVocab(prev, slug));
      store.set("customProfiles", (prev) => prev.map((p) => withoutDefaultVocab(p, slug)));
      store.set("sessionOverrides", (prev) =>
        prev.vocabs?.includes(slug) ? { ...prev, vocabs: without(prev.vocabs) } : prev,
      );
    });
    if (localVocabs.every((item) => item.slug === slug)) {
      setAllDomainFilterRaw(vh.clearIfLocal);
      setVocabFamilyFilterRaw(vh.clearIfLocal);
    }
    if (inspectingVocabId === slug) setInspectingVocabId(null);
  }

  function saveCustomPreset(name: string, slugs: readonly string[]) {
    const cleanName = name.trim();
    const validSlugs = resolveVocabSlugs(allVocabs, slugs);
    if (!cleanName || validSlugs.length === 0) return;
    const preset = vh.createCustomPreset(cleanName, validSlugs);
    store.set("customVocabPresets", (prev) => [...prev, preset]);
    showToast(`Saved preset "${cleanName}"`);
  }

  function deleteCustomPreset(id: string) {
    const name = customVocabPresets.find((p) => p.id === id)?.name ?? "";
    store.step(`Deleted preset "${name}"`, () =>
      store.set("customVocabPresets", (prev) => prev.filter((p) => p.id !== id)),
    );
    if (activePresetId === id) setActivePresetId(null);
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
    setVocabCopyMode: (mode: VocabCopyMode) => store.set("vocabCopyMode", mode),
    tickedTerms,
    setTickedTerms,
    clearTickedTerms,
    localVocabs,
    customVocabPresets,
    allVocabs,
    allVocabPresets,
    toggleVocabSelection,
    clearVocabSelection,
    addPresetToSelection,
    applyImportedSlugs,
    saveLocalVocab,
    deleteLocalVocab,
    saveCustomPreset,
    deleteCustomPreset,
  };
}
