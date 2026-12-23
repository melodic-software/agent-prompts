import { useCallback, useMemo, useState } from "react";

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

export interface LocalVocabPayload {
  readonly existingSlug: string | null;
  readonly title: string;
  readonly cluster: string;
  readonly summary: string;
  readonly body: string;
}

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
  readonly onDeleteVocabSlug?: (slug: string) => void;
  readonly showToast: (message: string) => void;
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
  const [presetDomainFilter, setPresetDomainFilter] = useState<string>("all");
  const [presetSearch, setPresetSearch] = useState("");
  const [presetType, setPresetType] = useState<VocabPresetType>("all");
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

  const setInspectingVocabId = useCallback(
    (slug: string | null, context?: VocabInspectContext | null) => {
      setInspectingVocabIdRaw(slug);
      if (slug === null) {
        setInspectContext(null);
      } else if (context !== undefined) {
        setInspectContext(context);
      }
    },
    [],
  );

  const setActiveFlowId = useCallback(
    (flowId: string) => {
      if (flowId === activeFlowId) return;
      setActiveFlowIdRaw(flowId);
      setActiveFlowModifiers(new Set());
    },
    [activeFlowId],
  );

  const toggleFlowModifier = useCallback((modifierId: string) => {
    setActiveFlowModifiers((prev) => {
      const next = new Set(prev);
      if (next.has(modifierId)) next.delete(modifierId);
      else next.add(modifierId);
      return next;
    });
  }, []);

  const setVocabMode = useCallback((mode: VocabViewMode) => {
    setVocabModeRaw(mode);
    setInspectingVocabIdRaw(null);
    setInspectContext(null);
    setActiveDomainSlug(null);
    setActiveSubGroupRaw("all");
    setVocabPage(1);
    if (mode === "packages") {
      setPresetDomainFilter("all");
      setPresetSearch("");
      setPresetType("all");
    }
    if (mode === "domains" || mode === "all") {
      setAllDomainFilterRaw("all");
      setVocabScopeRaw("all");
      setVocabSearchRaw("");
      setVocabOnlySelectedRaw(false);
    }
  }, []);

  const openPresetsForDomain = useCallback((domainSlug: string) => {
    setVocabModeRaw("packages");
    setInspectingVocabIdRaw(null);
    setInspectContext(null);
    setActiveDomainSlug(null);
    setPresetDomainFilter(domainSlug);
    setPresetSearch("");
    setPresetType("all");
  }, []);

  const drillIntoDomain = useCallback((slug: string | null, subGroup = "all") => {
    setVocabModeRaw("domains");
    setActiveDomainSlug(slug);
    setActiveSubGroupRaw(subGroup);
    setVocabScopeRaw("all");
    setVocabSearchRaw("");
    setVocabOnlySelectedRaw(false);
    setInspectingVocabIdRaw(null);
    setInspectContext(null);
    setVocabPage(1);
  }, []);

  const openVocabDoc = useCallback(
    (id: string, hash?: string) => {
      if (id === "__flows__") {
        setVocabModeRaw("flows");
        setActiveDomainSlug(null);
        setInspectingVocabId(null);
        if (hash && manifest.vocabFlows.some((f) => f.id === hash)) {
          setActiveFlowIdRaw(hash);
          setActiveFlowModifiers(new Set());
        }
        return;
      }
      if (id === "__index__") {
        drillIntoDomain(null);
        return;
      }
      if (id.startsWith("domain:")) {
        drillIntoDomain(id.slice("domain:".length));
        return;
      }
      setInspectingVocabId(id, null);
    },
    [manifest.vocabFlows, drillIntoDomain, setInspectingVocabId],
  );

  function setVocabSearch(value: string) {
    setVocabSearchRaw(value);
    setVocabPage(1);
  }

  function setAllDomainFilter(domainSlug: string) {
    setAllDomainFilterRaw(domainSlug);
    setVocabScopeRaw("all");
    setVocabPage(1);
  }

  function setActiveSubGroup(subGroup: string) {
    setActiveSubGroupRaw(subGroup);
    setVocabPage(1);
  }

  function setVocabScope(scope: string) {
    setVocabScopeRaw(scope);
    setVocabPage(1);
  }

  function setVocabSort(sort: VocabSortMode) {
    setVocabSortRaw(sort);
    setVocabPage(1);
  }

  function setVocabOnlySelected(next: boolean) {
    setVocabOnlySelectedRaw(next);
    setVocabPage(1);
  }

  function toggleVocabSelection(slug: string) {
    setSelectedVocabIds((prev) =>
      prev.includes(slug) ? prev.filter((id) => id !== slug) : [...prev, slug],
    );
  }

  function clearVocabSelection() {
    setSelectedVocabIds([]);
    setVocabOnlySelectedRaw(false);
  }

  function applyPreset(slugs: readonly string[], presetName?: string) {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    setSelectedVocabIds(valid);
    if (presetName) showToast(`Selected "${presetName}" (${valid.length} slices)`);
  }

  function addToSelection(slugs: readonly string[]) {
    setSelectedVocabIds((prev) => Array.from(new Set([...prev, ...slugs])));
  }

  function addPresetToSelection(slugs: readonly string[], presetName?: string) {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    addToSelection(valid);
    if (presetName) showToast(`Added "${presetName}" (${valid.length} slices) to selection`);
    else showToast(`Added ${valid.length} slices to selection`);
  }

  function applyImportedSlugs(slugs: readonly string[], additive = false) {
    const valid = resolveVocabSlugs(allVocabs, slugs);
    if (valid.length === 0) return;
    if (additive) {
      addToSelection(valid);
      showToast(`Added ${valid.length} imported slice${valid.length === 1 ? "" : "s"}`);
    } else {
      setSelectedVocabIds(valid);
      showToast(`Selected ${valid.length} imported slice${valid.length === 1 ? "" : "s"}`);
    }
  }

  function saveLocalVocab(payload: LocalVocabPayload) {
    const { doc, isNew } = buildLocalVocabDoc(payload);
    if (isNew) {
      setLocalVocabs((prev) => [...prev, doc]);
      setSelectedVocabIds((prev) => (prev.includes(doc.slug) ? prev : [...prev, doc.slug]));
    } else {
      setLocalVocabs((prev) => prev.map((item) => (item.slug === doc.slug ? doc : item)));
    }
    setInspectingVocabId(doc.slug, null);
    showToast(`Saved local vocabulary "${doc.title}"`);
  }

  function deleteLocalVocab(slug: string) {
    const nextLocal = localVocabs.filter((item) => item.slug !== slug);
    setLocalVocabs(nextLocal);
    if (nextLocal.length === 0) {
      setAllDomainFilterRaw((prev) => (prev === "local" ? "all" : prev));
    }
    setSelectedVocabIds((prev) => prev.filter((id) => id !== slug));
    setCustomVocabPresets((prev) =>
      prev
        .map((preset) => ({
          ...preset,
          slugs: preset.slugs.filter((s) => s !== slug),
        }))
        .filter((preset) => preset.slugs.length > 0),
    );
    onDeleteVocabSlug?.(slug);
    if (inspectingVocabId === slug) {
      setInspectingVocabId(null);
    }
    showToast("Local vocabulary deleted");
  }

  function saveCustomPreset(name: string, slugs: readonly string[]) {
    const cleanName = name.trim();
    const validSlugs = resolveVocabSlugs(allVocabs, slugs);
    if (!cleanName || validSlugs.length === 0) return;
    const preset: VocabPreset = {
      id: makeLocalId("custom", cleanName, "package"),
      name: cleanName,
      summary: `${validSlugs.length} saved domain slice${validSlugs.length === 1 ? "" : "s"}`,
      slugs: validSlugs,
      domainSlug: null,
      isCustom: true,
    };
    setCustomVocabPresets((prev) => [...prev, preset]);
    showToast(`Saved preset "${cleanName}"`);
  }

  function deleteCustomPreset(id: string) {
    setCustomVocabPresets((prev) => prev.filter((p) => p.id !== id));
    showToast("Saved preset deleted");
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
    openPresetsForDomain,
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
