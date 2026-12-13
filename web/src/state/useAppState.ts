import { useCallback, useEffect, useMemo, useState } from "react";

import {
  buildAssembledPrompt,
  EMPTY_SESSION_OVERRIDES,
  resolveEffectiveSettings,
} from "../domain/assemble.ts";
import { createGeneralSessionItem } from "../domain/sources.ts";
import type {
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
import { buildLocalPromptItem, exportBackupJson, readBackupJsonFile } from "./backup.ts";
import {
  applyDocumentTheme,
  copyToClipboard,
  createOptInOrgProfile,
  fetchRemoteOverrides,
  getOptInOrgProfileName,
  getOptInOrgProfileUrl,
  loadPersistedState,
  loadThemeMode,
  savePersistedState,
  saveThemeMode,
} from "./storage.ts";
import { useToast } from "./useToast.ts";

const OPT_IN_ORG_URL = getOptInOrgProfileUrl();
const OPT_IN_ORG_NAME = getOptInOrgProfileName();

export function useAppState(manifest: Manifest) {
  const initial = useMemo(() => loadPersistedState(), []);
  const toast = useToast();

  const [themeMode, setThemeMode] = useState<ThemeMode>(() => loadThemeMode());
  const [nav, setNav] = useState<"prompts" | "rules">("prompts");
  const [view, setView] = useState<"catalog" | "composer">("catalog");
  const [railOpen, setRailOpen] = useState(false);
  const [selectedSlug, setSelectedSlug] = useState(initial.selectedSlug);
  const [renderView, setRenderView] = useState<RenderView>("rendered");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState<SortMode>("pinned");
  const [showDeprecated, setShowDeprecated] = useState(false);
  const [page, setPage] = useState(1);
  const [pinned, setPinned] = useState<Set<string>>(() => new Set(initial.pinned));
  const [universalProfile, setUniversalProfile] = useState<Profile>(initial.universalProfile);
  const [customProfiles, setCustomProfiles] = useState<readonly Profile[]>(initial.customProfiles);
  const [orgOptInEnabled, setOrgOptInEnabled] = useState(
    Boolean(OPT_IN_ORG_URL && initial.orgOptInEnabled),
  );
  const [optInOrgBody, setOptInOrgBody] = useState("");
  const [activeProfileId, setActiveProfileId] = useState(initial.activeProfileId);
  const [overridesOn, setOverridesOn] = useState(initial.overridesOn);
  const [sessionOverrides, setSessionOverrides] =
    useState<SessionOverrides>(EMPTY_SESSION_OVERRIDES);
  const [paramValues, setParamValues] = useState<ParamValuesMap>({});
  const [localPrompts, setLocalPrompts] = useState<readonly PromptItem[]>(initial.localPrompts);
  const [selectedRuleId, setSelectedRuleId] = useState(manifest.rulesDocs[0]?.id ?? "");
  const [ruleSearch, setRuleSearch] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);

  const optInOrgProfile = useMemo(
    () =>
      OPT_IN_ORG_URL ? createOptInOrgProfile(OPT_IN_ORG_URL, OPT_IN_ORG_NAME, optInOrgBody) : null,
    [optInOrgBody],
  );

  useEffect(() => {
    if (!OPT_IN_ORG_URL || !orgOptInEnabled) return;
    const ctrl = new AbortController();
    void fetchRemoteOverrides(OPT_IN_ORG_URL, ctrl.signal).then((text) => {
      if (!ctrl.signal.aborted && text) setOptInOrgBody(text);
    });
    return () => ctrl.abort();
  }, [orgOptInEnabled]);

  const allProfiles = useMemo<readonly Profile[]>(() => {
    const list: Profile[] = [universalProfile];
    if (optInOrgProfile && orgOptInEnabled) list.push(optInOrgProfile);
    return [...list, ...customProfiles];
  }, [universalProfile, optInOrgProfile, orgOptInEnabled, customProfiles]);

  const activeProfile = useMemo(
    () => allProfiles.find((p) => p.id === activeProfileId) ?? universalProfile,
    [allProfiles, activeProfileId, universalProfile],
  );

  const generalItem = useMemo(() => createGeneralSessionItem(manifest.headSha), [manifest.headSha]);

  const allPrompts = useMemo<readonly PromptItem[]>(
    () => [generalItem, ...manifest.prompts, ...localPrompts],
    [generalItem, manifest.prompts, localPrompts],
  );

  const selectedItem = useMemo(
    () => allPrompts.find((p) => p.slug === selectedSlug) ?? generalItem,
    [allPrompts, selectedSlug, generalItem],
  );

  useEffect(() => {
    savePersistedState({
      selectedSlug,
      pinned: Array.from(pinned),
      universalProfile,
      customProfiles,
      orgOptInEnabled,
      activeProfileId,
      overridesOn,
      localPrompts,
    });
  }, [
    selectedSlug,
    pinned,
    universalProfile,
    customProfiles,
    orgOptInEnabled,
    activeProfileId,
    overridesOn,
    localPrompts,
  ]);

  useEffect(() => {
    applyDocumentTheme(themeMode, true);
    saveThemeMode(themeMode);
    if (themeMode !== "system" || !window.matchMedia) return;
    const mql = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyDocumentTheme("system", true);
    mql.addEventListener("change", listener);
    return () => mql.removeEventListener("change", listener);
  }, [themeMode]);

  useEffect(() => {
    if (nav === "rules") document.title = "Rules — Agent prompts";
    else if (view === "catalog") document.title = "Agent prompts";
    else document.title = `${selectedItem.title} — Agent prompts`;
  }, [nav, view, selectedItem.title]);

  const copyText = useCallback(
    async (text: string, message?: string) => {
      await copyToClipboard(text);
      if (message) toast.showToast(message);
    },
    [toast.showToast],
  );

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      const tag = document.activeElement?.tagName ?? "";
      const inField = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if ((event.metaKey || event.ctrlKey) && event.shiftKey && event.key.toLowerCase() === "c") {
        event.preventDefault();
        const { text } = buildAssembledPrompt({
          manifest,
          item: selectedItem,
          profile: activeProfile,
          overridesOn,
          sessionOverrides,
          paramValues,
        });
        void copyText(text, `Copied "${selectedItem.title}"`);
        return;
      }
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setPickerOpen(true);
        return;
      }
      if (!inField && event.key === "/") {
        event.preventDefault();
        const target =
          document.getElementById("catalogSearch") ??
          document.getElementById("railSearch") ??
          document.getElementById("rulesSearch");
        target?.focus();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [manifest, selectedItem, activeProfile, overridesOn, sessionOverrides, paramValues, copyText]);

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
    if (activeProfile.optInDeploy) return;
    const eff = resolveEffectiveSettings(
      selectedItem,
      activeProfile,
      sessionOverrides,
      paramValues,
    );
    const updated: Profile = {
      ...activeProfile,
      wrapperOn: eff.wrapperOn,
      outputMode: eff.outputMode,
      deliveryMode: eff.deliveryMode,
      contextLoading: eff.contextLoading,
      defaultScope: eff.scope,
      harness: eff.harness,
      voiceSteOn: eff.voiceSteOn,
    };
    if (updated.builtin) setUniversalProfile(updated);
    else setCustomProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
    setSessionOverrides(EMPTY_SESSION_OVERRIDES);
    toast.showToast(`Saved defaults to "${updated.name}"`);
  }

  function createProfile(): string {
    const id = `custom-${Date.now()}`;
    setCustomProfiles((prev) => [
      ...prev,
      {
        id,
        name: "New profile",
        deliveryMode: "ask-before-merge",
        contextLoading: "progressive",
        defaultScope: "",
        harness: "auto",
        outputMode: "inline",
        wrapperOn: true,
        voiceSteOn: false,
        url: "",
        body: "",
      },
    ]);
    return id;
  }

  function duplicateProfile(source: Profile): Profile {
    const id = `custom-${Date.now()}`;
    const copy: Profile = {
      ...source,
      id,
      name: `${source.name.replace(/\s*\(opt-in\)$/i, "")} (custom)`,
      builtin: false,
      optInDeploy: false,
    };
    setCustomProfiles((prev) => [...prev, copy]);
    setActiveProfileId(id);
    setSessionOverrides(EMPTY_SESSION_OVERRIDES);
    toast.showToast(`Created editable copy "${copy.name}"`);
    return copy;
  }

  function saveProfile(updated: Profile) {
    if (updated.builtin) {
      setUniversalProfile(updated);
    } else {
      setCustomProfiles((prev) => {
        const exists = prev.some((p) => p.id === updated.id);
        return exists ? prev.map((p) => (p.id === updated.id ? updated : p)) : [...prev, updated];
      });
    }
    setActiveProfileId(updated.id);
    setSessionOverrides(EMPTY_SESSION_OVERRIDES);
    toast.showToast(`Saved defaults for "${updated.name}"`);
  }

  function deleteProfile(profileId: string) {
    setCustomProfiles((prev) => prev.filter((p) => p.id !== profileId));
    if (activeProfileId === profileId) setActiveProfileId("universal");
    setSessionOverrides(EMPTY_SESSION_OVERRIDES);
    toast.showToast("Profile deleted");
  }

  function handleExportJson() {
    exportBackupJson({
      universalProfile,
      customProfiles,
      localPrompts,
      pinned: Array.from(pinned),
    });
    toast.showToast("Exported local backup JSON");
  }

  function handleImportJson(file: File) {
    readBackupJsonFile(
      file,
      (parsed) => {
        if (parsed.universalProfile) setUniversalProfile(parsed.universalProfile);
        if (Array.isArray(parsed.customProfiles)) setCustomProfiles(parsed.customProfiles);
        if (Array.isArray(parsed.localPrompts)) setLocalPrompts(parsed.localPrompts);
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
    setNav("prompts");
    setView("composer");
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
      setNav("prompts");
      setView("composer");
      toast.showToast(`Harness adapter set to ${action.slug}`);
    } else {
      setSelectedSlug(action.slug);
      setNav("prompts");
      setView("composer");
    }
  }

  return {
    toast,
    themeMode,
    setThemeMode,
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
    allProfiles,
    activeProfile,
    overridesOn,
    setOverridesOn,
    optInOrgProfile,
    orgOptInEnabled,
    toggleOrgOptIn: () => {
      const next = !orgOptInEnabled;
      setOrgOptInEnabled(next);
      if (next && optInOrgProfile) {
        setActiveProfileId(optInOrgProfile.id);
        toast.showToast("Opt-in organization profile enabled");
      } else {
        if (activeProfileId === optInOrgProfile?.id) setActiveProfileId("universal");
        toast.showToast("Opt-in organization profile disabled");
      }
      setSessionOverrides(EMPTY_SESSION_OVERRIDES);
    },
    selectProfile: (id: string) => {
      setActiveProfileId(id);
      setSessionOverrides(EMPTY_SESSION_OVERRIDES);
      const found = allProfiles.find((p) => p.id === id);
      if (found) toast.showToast(`Switched profile to "${found.name}"`);
    },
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
    pickerOpen,
    setPickerOpen,
    copyText,
    togglePin,
    setParam,
    resetParams,
    saveSessionToProfile,
    createProfile,
    duplicateProfile,
    saveProfile,
    deleteProfile,
    handleExportJson,
    handleImportJson,
    saveLocalPrompt,
    deleteLocalPrompt,
    applyRuleBindAction,
  };
}
