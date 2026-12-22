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
import { migrateVocabSlugs, resolveVocabDocs } from "../domain/vocabulary.ts";
import { buildLocalVocabDoc } from "./backup.ts";

export interface LocalVocabPayload {
  readonly existingSlug: string | null;
  readonly title: string;
  readonly cluster: string;
  readonly summary: string;
  readonly body: string;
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
  const [customVocabPresets, setCustomVocabPresets] = useState<readonly VocabPreset[]>(() => {
    const validSlugs = new Set([
      ...manifest.vocabularies.map((v) => v.slug),
      ...initialLocalVocabs.map((v) => v.slug),
    ]);
    return initialCustomPresets
      .map((preset) => ({ ...preset, slugs: migrateVocabSlugs(preset.slugs, validSlugs) }))
      .filter((preset) => preset.slugs.length > 0);
  });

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

  const drillIntoDomain = useCallback((slug: string, subGroup = "all") => {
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
        setInspectingVocabIdRaw(null);
        setInspectContext(null);
        if (hash && manifest.vocabFlows.some((f) => f.id === hash)) {
          setActiveFlowIdRaw(hash);
          setActiveFlowModifiers(new Set());
        }
        return;
      }
      if (id === "__index__") {
        setVocabModeRaw("domains");
        setActiveDomainSlug(null);
        setActiveSubGroupRaw("all");
        setVocabScopeRaw("all");
        setVocabSearchRaw("");
        setVocabOnlySelectedRaw(false);
        setVocabPage(1);
        setInspectingVocabIdRaw(null);
        setInspectContext(null);
        return;
      }
      if (id.startsWith("domain:")) {
        const domainSlug = id.slice("domain:".length);
        setVocabModeRaw("domains");
        setActiveDomainSlug(domainSlug);
        setActiveSubGroupRaw("all");
        setVocabScopeRaw("all");
        setVocabSearchRaw("");
        setVocabOnlySelectedRaw(false);
        setVocabPage(1);
        setInspectingVocabIdRaw(null);
        setInspectContext(null);
        return;
      }
      setInspectingVocabIdRaw(id);
      setInspectContext(null);
    },
    [manifest.vocabFlows],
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
    const valid = resolveVocabDocs(allVocabs, slugs).map((doc) => doc.slug);
    setSelectedVocabIds(valid);
    if (presetName) showToast(`Selected "${presetName}" (${valid.length} slices)`);
  }

  function addPresetToSelection(slugs: readonly string[], presetName?: string) {
    const valid = resolveVocabDocs(allVocabs, slugs).map((doc) => doc.slug);
    setSelectedVocabIds((prev) => {
      const merged = new Set([...prev, ...valid]);
      return Array.from(merged);
    });
    if (presetName) showToast(`Added "${presetName}" (${valid.length} slices) to selection`);
    else showToast(`Added ${valid.length} slices to selection`);
  }

  function applyImportedSlugs(slugs: readonly string[], additive = false) {
    const valid = resolveVocabDocs(allVocabs, slugs).map((doc) => doc.slug);
    if (valid.length === 0) return;
    if (additive) {
      setSelectedVocabIds((prev) => Array.from(new Set([...prev, ...valid])));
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
    setInspectingVocabIdRaw(doc.slug);
    setInspectContext(null);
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
      setInspectingVocabIdRaw(null);
      setInspectContext(null);
    }
    showToast("Local vocabulary deleted");
  }

  function saveCustomPreset(name: string, slugs: readonly string[]) {
    const cleanName = name.trim();
    const validSlugs = resolveVocabDocs(allVocabs, slugs).map((d) => d.slug);
    if (!cleanName || validSlugs.length === 0) return;
    const baseId = cleanName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
    const preset: VocabPreset = {
      id: `custom-${baseId || "package"}-${Date.now() % 1000}`,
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
      const validSlugs = new Set([
        ...manifest.vocabularies.map((v) => v.slug),
        ...mergedLocals.map((v) => v.slug),
      ]);
      setCustomVocabPresets(
        nextCustomPresets
          .map((preset) => ({ ...preset, slugs: migrateVocabSlugs(preset.slugs, validSlugs) }))
          .filter((preset) => preset.slugs.length > 0),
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
