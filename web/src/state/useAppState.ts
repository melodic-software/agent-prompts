import { useCallback, useEffect, useMemo, useState } from "react";

import {
  buildSavedProfile,
  describeSavedProfile,
  EMPTY_SESSION_OVERRIDES,
} from "../domain/effectiveSettings.ts";
import { buildDocsByPath } from "../domain/markdown.ts";
import { type AppRoute, buildShareUrl } from "../domain/routing.ts";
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
  copyToClipboard,
  loadPersistedState,
  loadSessionDefaultsOpen,
  loadThemeMode,
  saveSessionDefaultsOpen,
} from "./storage.ts";
import { restoreMissingItem, scrollWindowToTop, toggleInSet, undoToast } from "./uiHooks.ts";
import { useAppShortcuts } from "./useAppShortcuts.ts";
import { useCardsState } from "./useCardsState.ts";
import { useProfilesState } from "./useProfilesState.ts";
import { useToastStore } from "./useToast.ts";
import {
  deriveAppRoute,
  dispatchAppRoute,
  getShareBaseHref,
  type PendingDocHash,
  useDocPaneState,
  usePersistAppState,
  useThemeAndTitleSync,
  useUrlSync,
} from "./useUrlSync.ts";
import { useVocabularyState } from "./useVocabularyState.ts";

export type { PendingDocHash };

type LocalPromptPayload = Parameters<typeof buildLocalPromptItem>[0];

export function useAppState(manifest: Manifest) {
  const toast = useToastStore();
  const { showToast } = toast;
  const [{ initial, unreadable }] = useState(() => {
    let message = "";
    const loaded = loadPersistedState((text) => {
      message = text;
    });
    return { initial: loaded, unreadable: message };
  });
  useEffect(() => {
    if (unreadable) showToast(unreadable, { tone: "error", persistent: true });
  }, [unreadable, showToast]);

  const [themeMode, setThemeMode] = useState<ThemeMode>(loadThemeMode);
  const [sessionDefaultsOpen, setSessionDefaultsOpen] = useState(loadSessionDefaultsOpen);
  const [nav, setNav] = useState<ActiveTab>("prompts");
  const [view, setView] = useState<"catalog" | "composer">("catalog");
  const [railOpen, setRailOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(initial.selectedSlug);
  const [renderView, setRenderView] = useState<RenderView>("rendered");
  const [search, setSearchRaw] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortMode>("pinned");
  const [page, setPage] = useState(1);
  const [pinned, setPinned] = useState<Set<string>>(() => new Set(initial.pinned));
  const pinnedSlugs = useMemo(() => Array.from(pinned), [pinned]);
  const [sessionOverrides, setSessionOverrides] = useState(EMPTY_SESSION_OVERRIDES);
  const [paramValues, setParamValues] = useState<ParamValuesMap>({});
  const [localPrompts, setLocalPrompts] = useState<readonly PromptItem[]>(initial.localPrompts);
  const docs = useDocPaneState(manifest);
  const cards = useCardsState(manifest);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [shortcutsOpen, setShortcutsOpen] = useState(false);

  const profiles = useProfilesState({
    initial,
    onResetSession: () => setSessionOverrides(EMPTY_SESSION_OVERRIDES),
    showToast,
  });

  const vocab = useVocabularyState({
    manifest,
    initialLocalVocabs: initial.localVocabs,
    initialCustomPresets: initial.customVocabPresets,
    onDeleteVocabSlug: (slug) => {
      const prevVocabs = sessionOverrides.vocabs?.includes(slug) ? sessionOverrides.vocabs : null;
      const affected = [profiles.universalProfile, ...profiles.customProfiles].filter((p) =>
        p.defaultVocabs?.includes(slug),
      );
      if (prevVocabs) {
        setSessionOverrides((prev) =>
          prev.vocabs?.includes(slug)
            ? { ...prev, vocabs: prev.vocabs.filter((s) => s !== slug) }
            : prev,
        );
      }
      profiles.pruneVocabSlug(slug);
      return () => {
        if (prevVocabs) {
          setSessionOverrides((prev) => ({
            ...prev,
            vocabs: prev.vocabs
              ? restoreMissingItem(prev.vocabs, slug, (s) => s === slug)
              : prevVocabs,
          }));
        }
        for (const profile of affected) profiles.applyProfileUpdate(profile);
      };
    },
    showToast,
  });

  const generalItem = useMemo(() => createGeneralSessionItem(manifest), [manifest]);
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

  usePersistAppState(
    {
      selectedSlug,
      pinned: pinnedSlugs,
      universalProfile: profiles.universalProfile,
      customProfiles: profiles.customProfiles,
      orgOptInEnabled: profiles.orgOptInEnabled,
      activeProfileId: profiles.activeProfileId,
      overridesOn: profiles.overridesOn,
      localPrompts,
      localVocabs: vocab.localVocabs,
      customVocabPresets: vocab.customVocabPresets,
    },
    profiles.reportStorageResult,
    unreadable !== "",
  );
  useThemeAndTitleSync(themeMode, nav, view, selectedItem.title, profiles.reportStorageResult);

  const copyText = useCallback(
    async (text: string, message?: string, onCopied?: () => void) => {
      if (!(await copyToClipboard(text))) return showToast("Could not copy to the clipboard");
      if (message) showToast(message);
      onCopied?.();
    },
    [showToast],
  );

  const openPicker = useCallback(() => setPickerOpen(true), []);
  const openShortcuts = useCallback(() => setShortcutsOpen(true), []);

  const currentRoute = deriveAppRoute({
    nav,
    view,
    selectedSlug: selectedItem.slug,
    selectedRuleId: docs.selectedRuleId,
    activeRuleSection: docs.activeRuleSection,
    activeGuideId: docs.activeGuideId,
    activeGuideSection: docs.activeGuideSection,
    effectiveRuleDoc: docs.effectiveRuleDoc,
    effectiveGuideDoc: docs.effectiveGuideDoc,
    vocabRoute: vocab.currentVocabRoute,
    cardsRoute: cards.currentCardsRoute,
    composerVocabSlugs: effectiveVocabSlugs,
  });

  useUrlSync({
    manifest,
    route: currentRoute,
    applyRoute: (next) =>
      dispatchAppRoute(next, {
        manifest,
        setNav,
        setView,
        setSelectedSlug,
        setSessionOverrides,
        setRuleDoc: docs.setRuleDoc,
        setGuideDoc: docs.setGuideDoc,
        setPendingSection: docs.setPendingSection,
        applyVocabRoute: vocab.applyVocabRoute,
        applyCardsRoute: cards.applyCardsRoute,
      }),
    showToast,
    searchTextKey: nav === "rules" ? docs.ruleSearch : nav === "guides" ? docs.guidesSearch : "",
    extraPromptSlugs: localPrompts.map((p) => p.slug),
  });

  const shareBaseHref = useMemo(() => getShareBaseHref(manifest.repo), [manifest.repo]);
  const buildShareUrlForRoute = useCallback(
    (route: AppRoute) => buildShareUrl(shareBaseHref, route),
    [shareBaseHref],
  );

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
    onOpenShortcuts: openShortcuts,
    canCopyPrompt: nav === "prompts" && view === "composer",
  });

  const openDoc = useCallback(
    (tab: ActiveTab, id: string, hash?: string) => {
      setNav(tab);
      if (tab === "rules") docs.setRuleDoc(id, hash ?? null);
      else if (tab === "vocabulary") vocab.openVocabDoc(id, hash);
      else if (tab === "guides") docs.setGuideDoc(id, hash ?? null);
      else if (tab === "prompts") {
        setSelectedSlug(id);
        setView("composer");
      }
      docs.setPendingSection(tab, id, hash ?? null);
      if (!hash) scrollWindowToTop();
    },
    [docs.setGuideDoc, docs.setPendingSection, docs.setRuleDoc, vocab.openVocabDoc],
  );

  const setSearch = (value: string) => {
    setSearchRaw(value);
    setPage(1);
  };
  const showComposer = () => {
    setNav("prompts");
    setView("composer");
  };

  function attachVocabsToComposer(slugs: readonly string[]) {
    const resolved = resolveVocabSlugs(vocab.allVocabs, slugs);
    setSessionOverrides((prev) => ({ ...prev, vocabs: resolved }));
    showComposer();
    const n = resolved.length;
    showToast(
      n > 0
        ? `Attached ${n} vocabulary list${n === 1 ? "" : "s"} to Composer`
        : "Cleared Composer vocabularies",
    );
  }

  const togglePin = (slug: string) => setPinned((prev) => toggleInSet(prev, slug));

  function setParam(slug: string, name: string, value: string) {
    setParamValues((prev) => ({ ...prev, [slug]: { ...(prev[slug] ?? {}), [name]: value } }));
    if (name === "DELIVERY_MODE") setSessionOverrides((prev) => ({ ...prev, deliveryMode: null }));
  }

  function resetParams(slug: string) {
    const prev = paramValues[slug];
    setParamValues(({ [slug]: _removed, ...rest }) => rest);
    const undo =
      prev && Object.keys(prev).length > 0
        ? undoToast(() => setParamValues((p) => ({ ...p, [slug]: prev })))
        : undefined;
    showToast("Parameters reset", undo);
  }

  function saveSessionToProfile() {
    if (profiles.activeProfile.optInDeploy) return;
    const saved = buildSavedProfile(
      selectedItem,
      profiles.activeProfile,
      sessionOverrides,
      paramValues,
    );
    const defaultVocabs = resolveVocabSlugs(vocab.allVocabs, saved.defaultVocabs ?? []);
    const updated: Profile = { ...saved, defaultVocabs };
    profiles.applyProfileUpdate(updated);
    setSessionOverrides((prev) => ({ ...EMPTY_SESSION_OVERRIDES, refPin: prev.refPin }));
    showToast(describeSavedProfile(selectedItem, updated, paramValues));
  }

  function handleExportJson() {
    exportBackupJson({
      universalProfile: profiles.universalProfile,
      customProfiles: profiles.customProfiles,
      localPrompts,
      localVocabs: vocab.localVocabs,
      customVocabPresets: vocab.customVocabPresets,
      pinned: pinnedSlugs,
    });
    showToast("Exported local backup JSON");
  }

  function handleImportJson(file: File) {
    readBackupJsonFile(
      file,
      (parsed) => {
        profiles.importProfiles(parsed.universalProfile, parsed.customProfiles);
        if (Array.isArray(parsed.localPrompts)) setLocalPrompts(parsed.localPrompts);
        vocab.importVocabBackup(parsed.localVocabs, parsed.customVocabPresets);
        if (Array.isArray(parsed.pinned)) setPinned(new Set(parsed.pinned));
        showToast("Imported local backup JSON");
      },
      () => showToast("Could not read JSON file"),
    );
  }

  function saveLocalPrompt(payload: LocalPromptPayload) {
    const { item, isNew } = buildLocalPromptItem(payload);
    if (isNew) {
      setLocalPrompts((prev) => [...prev, item]);
      setSelectedSlug(item.slug);
      setPinned((prev) => new Set([...prev, item.slug]));
    } else setLocalPrompts((prev) => prev.map((p) => (p.slug === item.slug ? item : p)));
    showComposer();
    showToast(`Saved "${item.title}"`);
  }

  function deleteLocalPrompt(slug: string) {
    const deleted = localPrompts.find((item) => item.slug === slug);
    const wasPinned = pinned.has(slug);
    const prevSelected = selectedSlug;
    const prevView = view;
    setLocalPrompts((prev) => prev.filter((item) => item.slug !== slug));
    setPinned((prev) => new Set([...prev].filter((s) => s !== slug)));
    setSelectedSlug("ablate-agent-text");
    setView("catalog");
    const undo = deleted
      ? undoToast(() => {
          setLocalPrompts((prev) =>
            restoreMissingItem(prev, deleted, (i) => i.slug === deleted.slug),
          );
          if (wasPinned) setPinned((prev) => new Set([...prev, deleted.slug]));
          setSelectedSlug(prevSelected);
          setView(prevView);
        })
      : undefined;
    showToast(deleted ? `Deleted "${deleted.title}"` : "Local prompt deleted", undo);
  }

  function applyRuleBindAction(action: RuleBindAction) {
    if (action.type === "use-adapter") {
      setSessionOverrides((prev) => ({ ...prev, harness: action.slug }));
      showToast(`Harness adapter set to ${action.slug}`);
    } else setSelectedSlug(action.slug);
    showComposer();
  }

  const toggleSessionDefaultsOpen = () => {
    const next = !sessionDefaultsOpen;
    setSessionDefaultsOpen(next);
    profiles.reportStorageResult("sessionDefaults", saveSessionDefaultsOpen(next));
  };
  const patchSession = (patch: Partial<SessionOverrides>) =>
    setSessionOverrides((prev) => ({ ...prev, ...patch }));
  const resetSession = () => {
    const prev = sessionOverrides;
    const { slug } = selectedItem;
    const { DELIVERY_MODE: savedMode, ...otherParams } = paramValues[slug] ?? {};
    setSessionOverrides(EMPTY_SESSION_OVERRIDES);
    if (savedMode !== undefined) setParamValues((p) => ({ ...p, [slug]: otherParams }));
    showToast(
      "Reset to profile defaults",
      undoToast(() => {
        if (savedMode !== undefined) setParam(slug, "DELIVERY_MODE", savedMode);
        setSessionOverrides(prev);
      }),
    );
  };

  return {
    toast,
    themeMode,
    setThemeMode,
    sessionDefaultsOpen,
    toggleSessionDefaultsOpen,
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
    page,
    setPage,
    pinned,
    ...profiles,
    sessionOverrides,
    patchSession,
    resetSession,
    paramValues,
    allPrompts,
    selectedItem,
    ...docs,
    pickerOpen,
    setPickerOpen,
    shortcutsOpen,
    setShortcutsOpen,
    currentRoute,
    shareBaseHref,
    buildShareUrlForRoute,
    docsByPath,
    attachedVocabs,
    cards,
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
