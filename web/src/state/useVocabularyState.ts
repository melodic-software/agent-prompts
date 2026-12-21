import { useMemo, useState } from "react";

import type { Manifest, VocabCopyMode, VocabDoc, VocabPreset } from "../domain/types.ts";
import { resolveVocabDocs } from "../domain/vocabulary.ts";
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
  const [activeVocabId, setActiveVocabId] = useState<string>("__index__");
  const [vocabSearch, setVocabSearch] = useState("");
  const [vocabCluster, setVocabCluster] = useState("All");
  const [vocabCopyMode, setVocabCopyMode] = useState<VocabCopyMode>("terms");
  const [localVocabs, setLocalVocabs] = useState<readonly VocabDoc[]>(initialLocalVocabs);
  const [customVocabPresets, setCustomVocabPresets] =
    useState<readonly VocabPreset[]>(initialCustomPresets);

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

  function toggleVocabSelection(slug: string) {
    setSelectedVocabIds((prev) =>
      prev.includes(slug) ? prev.filter((id) => id !== slug) : [...prev, slug],
    );
  }

  function clearVocabSelection() {
    setSelectedVocabIds([]);
  }

  function applyPreset(slugs: readonly string[], presetName?: string) {
    const valid = resolveVocabDocs(allVocabs, slugs).map((doc) => doc.slug);
    setSelectedVocabIds(valid);
    if (valid[0]) setActiveVocabId(valid[0]);
    if (presetName) showToast(`Selected preset "${presetName}" (${valid.length} lists)`);
  }

  function saveLocalVocab(payload: LocalVocabPayload) {
    const { doc, isNew } = buildLocalVocabDoc(payload);
    if (isNew) {
      setLocalVocabs((prev) => [...prev, doc]);
      setSelectedVocabIds((prev) => (prev.includes(doc.slug) ? prev : [...prev, doc.slug]));
    } else {
      setLocalVocabs((prev) => prev.map((item) => (item.slug === doc.slug ? doc : item)));
    }
    setActiveVocabId(doc.slug);
    showToast(`Saved local vocabulary "${doc.title}"`);
  }

  function deleteLocalVocab(slug: string) {
    setLocalVocabs((prev) => prev.filter((item) => item.slug !== slug));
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
    if (activeVocabId === slug) setActiveVocabId("__index__");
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
      id: `custom-${baseId || "preset"}-${Date.now() % 1000}`,
      name: cleanName,
      summary: `${validSlugs.length} custom domain list${validSlugs.length === 1 ? "" : "s"}`,
      slugs: validSlugs,
      isCustom: true,
    };
    setCustomVocabPresets((prev) => [...prev, preset]);
    showToast(`Saved preset "${cleanName}"`);
  }

  function deleteCustomPreset(id: string) {
    setCustomVocabPresets((prev) => prev.filter((p) => p.id !== id));
    showToast("Custom preset deleted");
  }

  function importVocabBackup(
    nextLocalVocabs?: readonly VocabDoc[],
    nextCustomPresets?: readonly VocabPreset[],
  ) {
    if (Array.isArray(nextLocalVocabs)) setLocalVocabs(nextLocalVocabs);
    if (Array.isArray(nextCustomPresets)) setCustomVocabPresets(nextCustomPresets);
  }

  return {
    selectedVocabIds,
    setSelectedVocabIds,
    selectedVocabSet,
    selectedVocabs,
    activeVocabId,
    setActiveVocabId,
    vocabSearch,
    setVocabSearch,
    vocabCluster,
    setVocabCluster,
    vocabCopyMode,
    setVocabCopyMode,
    localVocabs,
    customVocabPresets,
    allVocabs,
    allVocabPresets,
    toggleVocabSelection,
    clearVocabSelection,
    applyPreset,
    saveLocalVocab,
    deleteLocalVocab,
    saveCustomPreset,
    deleteCustomPreset,
    importVocabBackup,
  };
}
