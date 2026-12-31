import { useCallback, useMemo, useState } from "react";

import { buildAssembledPrompt } from "../domain/assemble.ts";
import { pluralizeCards } from "../domain/cards.ts";
import {
  buildSavedProfile,
  describeSavedProfile,
  EMPTY_SESSION_OVERRIDES,
  pluralizeLists,
} from "../domain/effectiveSettings.ts";
import { buildDocsByPath } from "../domain/markdown.ts";
import { sameStringList } from "../domain/promptAssemblyRendering.ts";
import { type AppRoute, buildShareUrl } from "../domain/routing.ts";
import { createGeneralSessionItem } from "../domain/sources.ts";
import type {
  ActiveTab,
  Manifest,
  Profile,
  PromptItem,
  RenderView,
  RuleBindAction,
  SessionOverrides,
  SortMode,
  ThemeMode,
} from "../domain/types.ts";
import { resolveVocabDocs, resolveVocabSlugs } from "../domain/vocabulary.ts";
import { buildLocalPromptItem } from "./backup.ts";
import {
  copyToClipboard,
  loadSessionDefaultsOpen,
  loadThemeMode,
  saveSessionDefaultsOpen,
} from "./storage.ts";
import { scrollWindowToTop } from "./uiHooks.ts";
import { useAppShortcuts, useShortcutDialogs } from "./useAppShortcuts.ts";
import { useBackup } from "./useBackup.ts";
import { useCardsState } from "./useCardsState.ts";
import { useProfilesState } from "./useProfilesState.ts";
import { useToastStore } from "./useToast.ts";
import {
  deriveAppRoute,
  dispatchAppRoute,
  getShareBaseHref,
  type PendingDocHash,
  useDocPaneState,
  useThemeAndTitleSync,
  useUrlSync,
} from "./useUrlSync.ts";
import { useVocabularyState } from "./useVocabularyState.ts";
import { lastUndoAction, useWork, useWorkMessages } from "./useWork.ts";

export type { PendingDocHash };

type LocalPromptPayload = Parameters<typeof buildLocalPromptItem>[0];

export function useAppState(manifest: Manifest) {
  const toast = useToastStore();
  const { showToast } = toast;
  const session = useWork();
  const { store, work, saving, undoOffer, unreadable } = session;
  const { selectedSlug, sessionOverrides, paramValues, copiedValues, localPrompts } = work;
  useWorkMessages(session, showToast);

  const [themeMode, setThemeMode] = useState<ThemeMode>(loadThemeMode);
  const [sessionDefaultsOpen, setSessionDefaultsOpen] = useState(loadSessionDefaultsOpen);
  const [nav, setNav] = useState<ActiveTab>("prompts");
  const [view, setView] = useState<"catalog" | "composer">("catalog");
  const [railOpen, setRailOpen] = useState(false);
  const [renderView, setRenderView] = useState<RenderView>("rendered");
  const [search, setSearchRaw] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortMode>("pinned");
  const [page, setPage] = useState(1);
  const pinned = useMemo(() => new Set(work.pinned), [work.pinned]);
  const setSelectedSlug = useCallback((slug: string) => store.set("selectedSlug", slug), [store]);
  const docs = useDocPaneState(manifest);
  const cards = useCardsState(manifest, session);
  const dialogs = useShortcutDialogs();

  const profiles = useProfilesState({ session, showToast });
  const vocab = useVocabularyState({ manifest, session, showToast });
  const backup = useBackup({ session, activeProfileId: profiles.activeProfile.id, showToast });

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

  useThemeAndTitleSync(themeMode, nav, view, selectedItem.title, profiles.reportStorageResult);

  const copyText = useCallback(
    async (text: string, message?: string, onCopied?: () => void) => {
      if (!(await copyToClipboard(text))) return showToast("Could not copy to the clipboard");
      if (message) showToast(message, lastUndoAction(store));
      onCopied?.();
    },
    [showToast, store],
  );
  const noteValuesCopied = useCallback(
    (slug: string) => {
      const { [slug]: values = {} } = store.getSnapshot().work.paramValues;
      store.set("copiedValues", (prev) => ({ ...prev, [slug]: values }));
    },
    [store],
  );
  const isCopiedValue = (slug: string, name: string): boolean => {
    const value = paramValues[slug]?.[name];
    return Boolean(value?.trim()) && copiedValues[slug]?.[name] === value;
  };
  const undoLastStep = useCallback(() => {
    const label = store.undo();
    if (label) showToast(`Undone: ${label}`);
  }, [showToast, store]);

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

  function applySelection({ kind, sel }: Extract<AppRoute, { readonly sel: unknown }>) {
    function choose(before: readonly string[], message: string, change: () => void) {
      if (sameStringList(before, sel)) return;
      if (before.length > 0) store.step(message, change);
      else {
        change();
        showToast(message);
      }
    }
    if (kind === "cards") {
      choose(work.cardSlugs, `The link switched on ${pluralizeCards(sel.length)}`, () =>
        store.set("cardSlugs", sel),
      );
    } else if (kind === "prompt") {
      choose(effectiveVocabSlugs, `The link attached ${pluralizeLists(sel.length)}`, () =>
        patchSession({ vocabs: sel }),
      );
    } else {
      choose(work.selectedVocabSlugs, `The link selected ${pluralizeLists(sel.length)}`, () =>
        store.set("selectedVocabSlugs", sel),
      );
    }
  }

  useUrlSync({
    manifest,
    route: currentRoute,
    applyRoute: (next, isLink) =>
      dispatchAppRoute(
        next,
        {
          manifest,
          setNav,
          setView,
          setSelectedSlug,
          setRuleDoc: docs.setRuleDoc,
          setGuideDoc: docs.setGuideDoc,
          setPendingSection: docs.setPendingSection,
          applyVocabRoute: vocab.applyVocabRoute,
          applyCardsRoute: cards.applyCardsRoute,
          applySelection,
        },
        isLink,
      ),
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
    addendum: cards.addendum,
    copyText,
    onPromptCopied: noteValuesCopied,
    onUndo: undoLastStep,
    onOpenPicker: dialogs.openPicker,
    onOpenShortcuts: dialogs.openShortcuts,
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
    [
      docs.setGuideDoc,
      docs.setPendingSection,
      docs.setRuleDoc,
      setSelectedSlug,
      vocab.openVocabDoc,
    ],
  );

  const setSearch = (value: string) => {
    setSearchRaw(value);
    setPage(1);
  };
  const showComposer = () => {
    setNav("prompts");
    setView("composer");
  };

  const patchSession = (patch: Partial<SessionOverrides>) =>
    store.set("sessionOverrides", (prev) => ({ ...prev, ...patch }));

  function changeAttachedVocabs(slugs: readonly string[]) {
    const removed = attachedVocabs.filter((doc) => !slugs.includes(doc.slug));
    const [first] = removed;
    if (!first) return patchSession({ vocabs: slugs });
    const what = removed.length === 1 ? `"${first.title}"` : pluralizeLists(removed.length);
    store.step(`Removed ${what} from the prompt`, () => patchSession({ vocabs: slugs }));
  }

  function attachVocabsToComposer(slugs: readonly string[]) {
    const resolved = resolveVocabSlugs(vocab.allVocabs, slugs);
    if (resolved.length === 0) return;
    const all = Array.from(new Set([...effectiveVocabSlugs, ...resolved]));
    patchSession({ vocabs: all });
    showComposer();
    const total = all.length > resolved.length ? `, ${all.length} in all` : "";
    showToast(`Attached ${pluralizeLists(resolved.length)} to Composer${total}`);
  }

  function quickCopy(item: PromptItem, onCopied?: () => void) {
    const { text } = buildAssembledPrompt({
      manifest,
      item,
      profile: profiles.activeProfile,
      overridesOn: profiles.overridesOn,
      sessionOverrides,
      // Why: typed values leave the page only from the page that shows them.
      paramValues: {},
      vocabDocs: attachedVocabs,
      addendum: cards.addendum,
    });
    void copyText(text, `Copied "${item.title}"`, onCopied);
  }

  const togglePin = (slug: string) =>
    store.set("pinned", (prev) =>
      prev.includes(slug) ? prev.filter((item) => item !== slug) : [...prev, slug],
    );

  function setParam(slug: string, name: string, value: string) {
    store.set("paramValues", (prev) => ({
      ...prev,
      [slug]: { ...(prev[slug] ?? {}), [name]: value },
    }));
    if (name === "DELIVERY_MODE") patchSession({ deliveryMode: null });
  }

  function resetParams(slug: string) {
    if (Object.keys(paramValues[slug] ?? {}).length === 0) return;
    store.step("Parameters reset", () =>
      store.set("paramValues", ({ [slug]: _removed, ...rest }) => rest),
    );
  }

  function saveSessionToProfile() {
    const { activeProfile } = profiles;
    if (activeProfile.optInDeploy) return;
    const saved = buildSavedProfile(selectedItem, activeProfile, sessionOverrides, paramValues);
    const defaultVocabs = resolveVocabSlugs(vocab.allVocabs, saved.defaultVocabs ?? []);
    const updated: Profile = { ...saved, defaultVocabs };
    store.step(describeSavedProfile(selectedItem, updated, paramValues), () => {
      profiles.applyProfileUpdate(updated);
      patchSession({ ...EMPTY_SESSION_OVERRIDES, refPin: sessionOverrides.refPin });
    });
  }

  function saveLocalPrompt(payload: LocalPromptPayload) {
    const { item, isNew } = buildLocalPromptItem(payload);
    const message = `Saved "${item.title}"`;
    if (isNew) {
      store.set("localPrompts", (prev) => [...prev, item]);
      setSelectedSlug(item.slug);
      store.set("pinned", (prev) => [...prev, item.slug]);
      showToast(message);
    } else {
      store.step(message, () =>
        store.set("localPrompts", (prev) => prev.map((p) => (p.slug === item.slug ? item : p))),
      );
    }
    showComposer();
  }

  function deleteLocalPrompt(slug: string) {
    const title = localPrompts.find((item) => item.slug === slug)?.title ?? slug;
    store.step(`Deleted "${title}"`, () => {
      store.set("localPrompts", (prev) => prev.filter((item) => item.slug !== slug));
      store.set("pinned", (prev) =>
        prev.includes(slug) ? prev.filter((item) => item !== slug) : prev,
      );
      setSelectedSlug("ablate-agent-text");
    });
    setView("catalog");
  }

  function applyRuleBindAction(action: RuleBindAction) {
    if (action.type === "use-adapter") {
      store.step(`Harness adapter set to ${action.slug}`, () =>
        patchSession({ harness: action.slug }),
      );
    } else setSelectedSlug(action.slug);
    showComposer();
  }

  const toggleSessionDefaultsOpen = () => {
    const next = !sessionDefaultsOpen;
    setSessionDefaultsOpen(next);
    profiles.reportStorageResult("sessionDefaults", saveSessionDefaultsOpen(next));
  };
  const resetSession = () => {
    const { slug } = selectedItem;
    store.step("Reset to profile defaults", () => {
      store.set("sessionOverrides", EMPTY_SESSION_OVERRIDES);
      store.set("paramValues", (prev) => {
        const { DELIVERY_MODE: savedMode, ...others } = prev[slug] ?? {};
        return savedMode === undefined ? prev : { ...prev, [slug]: others };
      });
    });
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
    ...backup,
    storageWarning:
      saving.state === "failed" ? saving.error : unreadable || profiles.storageWarning,
    saving,
    retrySave: store.retrySave,
    unreadable,
    undoOffer,
    undoLastStep,
    dismissUndo: store.dismissUndo,
    drafts: {
      values: work.drafts,
      write: (key: string, draft: Readonly<Record<string, unknown>> | null) =>
        store.set("drafts", ({ [key]: _previous, ...others }) =>
          draft ? { ...others, [key]: draft } : others,
        ),
    },
    sessionOverrides,
    patchSession,
    resetSession,
    paramValues,
    quickCopy,
    noteValuesCopied,
    isCopiedValue,
    allPrompts,
    selectedItem,
    ...docs,
    ...dialogs,
    currentRoute,
    shareBaseHref,
    buildShareUrlForRoute,
    docsByPath,
    attachedVocabs,
    cards,
    vocab,
    openDoc,
    changeAttachedVocabs,
    attachVocabsToComposer,
    copyText,
    togglePin,
    setParam,
    resetParams,
    saveSessionToProfile,
    saveLocalPrompt,
    deleteLocalPrompt,
    applyRuleBindAction,
  };
}
