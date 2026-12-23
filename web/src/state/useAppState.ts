import { useCallback, useEffect, useMemo, useState } from "react";

import {
  buildSavedProfile,
  describeSavedProfile,
  EMPTY_SESSION_OVERRIDES,
} from "../domain/effectiveSettings.ts";
import { buildDocsByPath } from "../domain/markdown.ts";
import { createGeneralSessionItem } from "../domain/sources.ts";
import type {
  ActiveTab,
  Manifest,
  ParamValuesMap,
  Profile,
  PromptItem,
  RenderView,
  RuleBindAction,
  SessionOverrides,
  SortMode,
  ThemeMode,
} from "../domain/types.ts";
import { resolveVocabDocs, resolveVocabSlugs } from "../domain/vocabulary.ts";
import { buildLocalPromptItem, exportBackupJson, readBackupJsonFile } from "./backup.ts";
import {
  applyDocumentTheme,
  copyToClipboard,
  loadPersistedState,
  loadSessionDefaultsOpen,
  loadThemeMode,
  savePersistedState,
  saveSessionDefaultsOpen,
  saveThemeMode,
} from "./storage.ts";
import { useAppShortcuts } from "./useAppShortcuts.ts";
import { useProfilesState } from "./useProfilesState.ts";
import { useToast } from "./useToast.ts";
import { useVocabularyState } from "./useVocabularyState.ts";

export interface PendingDocHash {
  readonly tab: ActiveTab;
  readonly id: string;
  readonly hash: string;
  readonly nonce: number;
}

export function useAppState(manifest: Manifest) {
  const initial = useMemo(() => loadPersistedState(), []);
  const toast = useToast();

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadThemeMode());
  const [sessionDefaultsOpen, setSessionDefaultsOpen] = useState<boolean>(() =>
    loadSessionDefaultsOpen(),
  );
  const [nav, setNav] = useState<ActiveTab>("prompts");
  const [view, setView] = useState<"catalog" | "composer">("catalog");
  const [railOpen, setRailOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(initial.selectedSlug);
  const [renderView, setRenderView] = useState<RenderView>("rendered");
  const [search, setSearchRaw] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortMode>("pinned");
  const [showDeprecated, setShowDeprecated] = useState(false);
  const [page, setPage] = useState(1);
  const [pinned, setPinned] = useState<Set<string>>(() => new Set(initial.pinned));
  const [sessionOverrides, setSessionOverrides] =
    useState<SessionOverrides>(EMPTY_SESSION_OVERRIDES);
  const [paramValues, setParamValues] = useState<ParamValuesMap>({});
  const [localPrompts, setLocalPrompts] = useState<readonly PromptItem[]>(initial.localPrompts);
  const [selectedRuleId, setSelectedRuleId] = useState(manifest.rulesDocs[0]?.id ?? "");
  const [ruleSearch, setRuleSearch] = useState("");
  const [activeGuideId, setActiveGuideId] = useState(manifest.guides[0]?.slug ?? "");
  const [guidesSearch, setGuidesSearch] = useState("");
  const [pendingHash, setPendingHash] = useState<PendingDocHash | null>(null);
  const [pickerOpen, setPickerOpen] = useState(false);

  const profiles = useProfilesState({
    initial,
    onResetSession: () => setSessionOverrides(EMPTY_SESSION_OVERRIDES),
    showToast: toast.showToast,
  });

  const vocab = useVocabularyState({
    manifest,
    initialLocalVocabs: initial.localVocabs,
    initialCustomPresets: initial.customVocabPresets,
    onDeleteVocabSlug: (slug) => {
      setSessionOverrides((prev) =>
        prev.vocabs?.includes(slug)
          ? { ...prev, vocabs: prev.vocabs.filter((s) => s !== slug) }
          : prev,
      );
      profiles.pruneVocabSlug(slug);
    },
    showToast: toast.showToast,
  });

  const generalItem = useMemo(() => createGeneralSessionItem(manifest.headSha), [manifest.headSha]);

  const allPrompts = useMemo<readonly PromptItem[]>(
    () => [generalItem, ...manifest.prompts, ...localPrompts],
    [generalItem, manifest.prompts, localPrompts],
  );

  const selectedItem = useMemo(
    () => allPrompts.find((p) => p.slug === selectedSlug) ?? generalItem,
    [allPrompts, selectedSlug, generalItem],
  );

  const docsByPath = useMemo(
    () => buildDocsByPath(manifest, vocab.localVocabs),
    [manifest, vocab.localVocabs],
  );

  const effectiveVocabSlugs = useMemo(
    () => sessionOverrides.vocabs ?? profiles.activeProfile.defaultVocabs ?? [],
    [sessionOverrides.vocabs, profiles.activeProfile.defaultVocabs],
  );

  const attachedVocabs = useMemo(
    () => resolveVocabDocs(vocab.allVocabs, effectiveVocabSlugs),
    [vocab.allVocabs, effectiveVocabSlugs],
  );

  useEffect(() => {
    savePersistedState({
      selectedSlug,
      pinned: Array.from(pinned),
      universalProfile: profiles.universalProfile,
      customProfiles: profiles.customProfiles,
      orgOptInEnabled: profiles.orgOptInEnabled,
      activeProfileId: profiles.activeProfileId,
      overridesOn: profiles.overridesOn,
      localPrompts,
      localVocabs: vocab.localVocabs,
      customVocabPresets: vocab.customVocabPresets,
    });
  }, [
    selectedSlug,
    pinned,
    profiles.universalProfile,
    profiles.customProfiles,
    profiles.orgOptInEnabled,
    profiles.activeProfileId,
    profiles.overridesOn,
    localPrompts,
    vocab.localVocabs,
    vocab.customVocabPresets,
  ]);

  useEffect(() => {
    applyDocumentTheme(themeMode);
    saveThemeMode(themeMode);
    if (themeMode !== "system" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyDocumentTheme("system");
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [themeMode]);

  useEffect(() => {
    if (nav === "rules") document.title = "Rules — Agent prompts";
    else if (nav === "vocabulary") document.title = "Vocabulary — Agent prompts";
    else if (nav === "guides") document.title = "Guides — Agent prompts";
    else if (view === "catalog") document.title = "Agent prompts";
    else document.title = `${selectedItem.title} — Agent prompts`;
  }, [nav, view, selectedItem.title]);

  const copyText = useCallback(
    async (text: string, message?: string, onCopied?: () => void) => {
      if (!(await copyToClipboard(text))) {
        toast.showToast("Could not copy to the clipboard");
        return;
      }
      if (message) toast.showToast(message);
      onCopied?.();
    },
    [toast.showToast],
  );

  const openPicker = useCallback(() => setPickerOpen(true), []);

  useAppShortcuts({
    manifest,
    selectedItem,
    activeProfile: profiles.activeProfile,
    overridesOn: profiles.overridesOn,
    sessionOverrides,
    paramValues,
    attachedVocabs,
    copyText,
    onOpenPicker: openPicker,
  });

  const clearPendingHash = useCallback(() => setPendingHash(null), []);

  const openDoc = useCallback(
    (tab: ActiveTab, id: string, hash?: string) => {
      setNav(tab);
      if (tab === "rules") {
        setSelectedRuleId(id);
        setRuleSearch("");
      } else if (tab === "vocabulary") vocab.openVocabDoc(id, hash);
      else if (tab === "guides") {
        setActiveGuideId(id);
        setGuidesSearch("");
      } else if (tab === "prompts") {
        setSelectedSlug(id);
        setView("composer");
      }
      setPendingHash(hash ? { tab, id, hash, nonce: Date.now() } : null);
    },
    [vocab.openVocabDoc],
  );

  function setSearch(value: string) {
    setSearchRaw(value);
    setPage(1);
  }

  function showComposer() {
    setNav("prompts");
    setView("composer");
  }

  function attachVocabsToComposer(slugs: readonly string[]) {
    const resolved = resolveVocabSlugs(vocab.allVocabs, slugs);
    setSessionOverrides((prev) => ({ ...prev, vocabs: resolved }));
    showComposer();
    toast.showToast(
      resolved.length > 0
        ? `Attached ${resolved.length} vocabulary list${resolved.length === 1 ? "" : "s"} to Composer`
        : "Cleared Composer vocabularies",
    );
  }

  function togglePin(slug: string) {
    setPinned((prev) => {
      const next = new Set(prev);
      if (next.has(slug)) next.delete(slug);
      else next.add(slug);
      return next;
    });
  }

  function setParam(slug: string, name: string, value: string) {
    setParamValues((prev) => ({
      ...prev,
      [slug]: { ...(prev[slug] ?? {}), [name]: value },
    }));
    if (name === "DELIVERY_MODE") {
      setSessionOverrides((prev) => ({ ...prev, deliveryMode: null }));
    }
  }

  function resetParams(slug: string) {
    setParamValues((prev) => {
      const next = { ...prev };
      delete next[slug];
      return next;
    });
    toast.showToast("Parameters reset");
  }

  function saveSessionToProfile() {
    if (profiles.activeProfile.optInDeploy) return;
    const saved = buildSavedProfile(
      selectedItem,
      profiles.activeProfile,
      sessionOverrides,
      paramValues,
    );
    const updated: Profile = {
      ...saved,
      defaultVocabs: resolveVocabSlugs(vocab.allVocabs, saved.defaultVocabs ?? []),
    };
    profiles.applyProfileUpdate(updated);
    setSessionOverrides(EMPTY_SESSION_OVERRIDES);
    toast.showToast(describeSavedProfile(selectedItem, updated, paramValues));
  }

  function handleExportJson() {
    exportBackupJson({
      universalProfile: profiles.universalProfile,
      customProfiles: profiles.customProfiles,
      localPrompts,
      localVocabs: vocab.localVocabs,
      customVocabPresets: vocab.customVocabPresets,
      pinned: Array.from(pinned),
    });
    toast.showToast("Exported local backup JSON");
  }

  function handleImportJson(file: File) {
    readBackupJsonFile(
      file,
      (parsed) => {
        profiles.importProfiles(parsed.universalProfile, parsed.customProfiles);
        if (Array.isArray(parsed.localPrompts)) setLocalPrompts(parsed.localPrompts);
        vocab.importVocabBackup(parsed.localVocabs, parsed.customVocabPresets);
        if (Array.isArray(parsed.pinned)) setPinned(new Set(parsed.pinned));
        toast.showToast("Imported local backup JSON");
      },
      () => toast.showToast("Could not read JSON file"),
    );
  }

  function saveLocalPrompt(payload: {
    readonly existingSlug: string | null;
    readonly title: string;
    readonly category: string;
    readonly slot: string;
    readonly summary: string;
    readonly body: string;
  }) {
    const { item, isNew } = buildLocalPromptItem(payload);
    if (isNew) {
      setLocalPrompts((prev) => [...prev, item]);
      setSelectedSlug(item.slug);
      setPinned((prev) => new Set([...prev, item.slug]));
    } else {
      setLocalPrompts((prev) => prev.map((p) => (p.slug === item.slug ? item : p)));
    }
    showComposer();
    toast.showToast(`Saved "${item.title}"`);
  }

  function deleteLocalPrompt(slug: string) {
    setLocalPrompts((prev) => prev.filter((item) => item.slug !== slug));
    setPinned((prev) => {
      const next = new Set(prev);
      next.delete(slug);
      return next;
    });
    setSelectedSlug("ablate-agent-text");
    setView("catalog");
    toast.showToast("Local prompt deleted");
  }

  function applyRuleBindAction(action: RuleBindAction) {
    if (action.type === "use-adapter") {
      setSessionOverrides((prev) => ({ ...prev, harness: action.slug }));
      toast.showToast(`Harness adapter set to ${action.slug}`);
    } else {
      setSelectedSlug(action.slug);
    }
    showComposer();
  }

  return {
    toast,
    themeMode,
    setThemeMode,
    sessionDefaultsOpen,
    toggleSessionDefaultsOpen: () =>
      setSessionDefaultsOpen((prev) => {
        const next = !prev;
        saveSessionDefaultsOpen(next);
        return next;
      }),
    nav,
    setNav,
    view,
    setView,
    railOpen,
    setRailOpen,
    selectedSlug,
    setSelectedSlug,
    renderView,
    setRenderView,
    search,
    setSearch,
    category,
    setCategory,
    sort,
    setSort,
    showDeprecated,
    setShowDeprecated,
    page,
    setPage,
    pinned,
    ...profiles,
    sessionOverrides,
    patchSession: (patch: Partial<SessionOverrides>) =>
      setSessionOverrides((prev) => ({ ...prev, ...patch })),
    resetSession: () => {
      setSessionOverrides(EMPTY_SESSION_OVERRIDES);
      toast.showToast("Reset to profile defaults");
    },
    paramValues,
    allPrompts,
    selectedItem,
    selectedRuleId,
    setSelectedRuleId,
    ruleSearch,
    setRuleSearch,
    activeGuideId,
    setActiveGuideId,
    guidesSearch,
    setGuidesSearch,
    pendingHash,
    clearPendingHash,
    pickerOpen,
    setPickerOpen,
    docsByPath,
    attachedVocabs,
    vocab,
    openDoc,
    attachVocabsToComposer,
    copyText,
    togglePin,
    setParam,
    resetParams,
    saveSessionToProfile,
    handleExportJson,
    handleImportJson,
    saveLocalPrompt,
    deleteLocalPrompt,
    applyRuleBindAction,
  };
}
