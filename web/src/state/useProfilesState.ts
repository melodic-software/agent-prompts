import { useCallback, useEffect, useEffectEvent, useMemo, useRef, useState } from "react";

import { createProfileDefaults } from "../domain/sources.ts";
import type { PersistedState, Profile } from "../domain/types.ts";
import {
  createOptInOrgProfile,
  fetchRemoteOverrides,
  getOptInOrgProfileName,
  getOptInOrgProfileUrl,
  type StorageWriteResult,
} from "./storage.ts";
import type { ShowToastFn, ToastOptions } from "./useToast.ts";

const OPT_IN_ORG_URL = getOptInOrgProfileUrl();
const OPT_IN_ORG_NAME = getOptInOrgProfileName();

export type RemoteOverridesStatus = "idle" | "loading" | "ready" | "error";
export type StorageErrorKey = "state" | "theme" | "sessionDefaults";

function withoutDefaultVocab(profile: Profile, slug: string): Profile {
  return profile.defaultVocabs?.includes(slug)
    ? { ...profile, defaultVocabs: profile.defaultVocabs.filter((s) => s !== slug) }
    : profile;
}

export function useProfilesState(options: {
  readonly initial: PersistedState;
  readonly onResetSession: () => void;
  readonly showToast: ShowToastFn;
  readonly optInOrgUrl?: string;
  readonly optInOrgName?: string;
}) {
  const {
    initial,
    onResetSession,
    showToast,
    optInOrgUrl = OPT_IN_ORG_URL,
    optInOrgName = OPT_IN_ORG_NAME,
  } = options;

  const [universalProfile, setUniversalProfile] = useState<Profile>(initial.universalProfile);
  const [customProfiles, setCustomProfiles] = useState<readonly Profile[]>(initial.customProfiles);
  const [orgOptInEnabled, setOrgOptInEnabled] = useState(
    Boolean(optInOrgUrl && initial.orgOptInEnabled),
  );
  const [optInOrgBody, setOptInOrgBody] = useState("");
  const [remoteOverridesStatus, setRemoteOverridesStatus] = useState<RemoteOverridesStatus>(
    optInOrgUrl && initial.orgOptInEnabled ? "loading" : "idle",
  );
  const [remoteOverridesError, setRemoteOverridesError] = useState<string | null>(null);
  const [storageErrors, setStorageErrors] = useState<Record<StorageErrorKey, string | null>>({
    state: null,
    theme: null,
    sessionDefaults: null,
  });
  const [activeProfileId, setActiveProfileId] = useState(initial.activeProfileId);
  const [overridesOn, setOverridesOn] = useState(initial.overridesOn);
  const announcedOptInRef = useRef(false);
  const remoteAbortRef = useRef<AbortController | null>(null);
  const lastStorageErrorsRef = useRef<Record<StorageErrorKey, string | null>>({
    state: null,
    theme: null,
    sessionDefaults: null,
  });

  const notifyToast = useEffectEvent((message: string, toastOptions?: ToastOptions) => {
    showToast(message, toastOptions);
  });

  const optInOrgProfile = useMemo(
    () => (optInOrgUrl ? createOptInOrgProfile(optInOrgUrl, optInOrgName, optInOrgBody) : null),
    [optInOrgUrl, optInOrgName, optInOrgBody],
  );

  const runRemoteFetch = useCallback((url: string, announceOnSuccess: boolean) => {
    remoteAbortRef.current?.abort();
    const ctrl = new AbortController();
    remoteAbortRef.current = ctrl;
    setRemoteOverridesStatus("loading");
    setRemoteOverridesError(null);
    void fetchRemoteOverrides(url, ctrl.signal).then((result) => {
      if (ctrl.signal.aborted || (!result.ok && result.aborted)) return;
      if (result.ok) {
        setOptInOrgBody(result.text);
        setRemoteOverridesStatus("ready");
        setRemoteOverridesError(null);
        if (announceOnSuccess) notifyToast("Opt-in organization profile loaded");
        return;
      }
      setRemoteOverridesStatus("error");
      setRemoteOverridesError(result.error);
      notifyToast(result.error, { tone: "error" });
    });
  }, []);

  useEffect(() => {
    if (!optInOrgUrl || !orgOptInEnabled) {
      remoteAbortRef.current?.abort();
      remoteAbortRef.current = null;
      setRemoteOverridesStatus("idle");
      setRemoteOverridesError(null);
      return;
    }
    const announce = announcedOptInRef.current;
    announcedOptInRef.current = false;
    runRemoteFetch(optInOrgUrl, announce);
    return () => {
      remoteAbortRef.current?.abort();
      remoteAbortRef.current = null;
    };
  }, [optInOrgUrl, orgOptInEnabled, runRemoteFetch]);

  const retryRemoteOverrides = useCallback(() => {
    if (!optInOrgUrl || !orgOptInEnabled) return;
    runRemoteFetch(optInOrgUrl, true);
  }, [optInOrgUrl, orgOptInEnabled, runRemoteFetch]);

  const reportStorageResult = useCallback((key: StorageErrorKey, result: StorageWriteResult) => {
    const nextError = result.ok ? null : result.error;
    if (lastStorageErrorsRef.current[key] === nextError) return;
    lastStorageErrorsRef.current[key] = nextError;
    setStorageErrors((prev) => (prev[key] === nextError ? prev : { ...prev, [key]: nextError }));
    if (nextError) notifyToast(nextError, { tone: "error" });
  }, []);

  const storageWarning =
    storageErrors.state ?? storageErrors.theme ?? storageErrors.sessionDefaults;

  const allProfiles = useMemo<readonly Profile[]>(() => {
    const list: Profile[] = [universalProfile];
    if (optInOrgProfile && orgOptInEnabled) list.push(optInOrgProfile);
    return [...list, ...customProfiles];
  }, [universalProfile, optInOrgProfile, orgOptInEnabled, customProfiles]);

  const activeProfile = useMemo(
    () => allProfiles.find((p) => p.id === activeProfileId) ?? universalProfile,
    [allProfiles, activeProfileId, universalProfile],
  );

  function createProfile(): string {
    const id = `custom-${Date.now()}`;
    setCustomProfiles((prev) => [...prev, { id, name: "New profile", ...createProfileDefaults() }]);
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
    onResetSession();
    showToast(`Created editable copy "${copy.name}"`);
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
    onResetSession();
    showToast(`Saved defaults for "${updated.name}"`);
  }

  function returnToUniversal() {
    setActiveProfileId("universal");
    onResetSession();
  }

  function deleteProfile(profileId: string) {
    setCustomProfiles((prev) => prev.filter((p) => p.id !== profileId));
    if (activeProfileId === profileId) returnToUniversal();
    showToast("Profile deleted");
  }

  function toggleOrgOptIn() {
    const next = !orgOptInEnabled;
    setOrgOptInEnabled(next);
    if (next && optInOrgProfile) {
      announcedOptInRef.current = true;
      setActiveProfileId(optInOrgProfile.id);
      onResetSession();
    } else {
      announcedOptInRef.current = false;
      setOptInOrgBody("");
      if (activeProfileId === optInOrgProfile?.id) returnToUniversal();
      showToast("Opt-in organization profile disabled");
    }
  }

  function selectProfile(id: string) {
    setActiveProfileId(id);
    onResetSession();
    const found = allProfiles.find((p) => p.id === id);
    if (found) showToast(`Switched profile to "${found.name}"`);
  }

  function applyProfileUpdate(updated: Profile) {
    if (updated.builtin) setUniversalProfile(updated);
    else setCustomProfiles((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  }

  function pruneVocabSlug(slug: string) {
    setUniversalProfile((prev) => withoutDefaultVocab(prev, slug));
    setCustomProfiles((prev) => prev.map((p) => withoutDefaultVocab(p, slug)));
  }

  function importProfiles(nextUniversal?: Profile, nextCustom?: readonly Profile[]) {
    if (nextUniversal) setUniversalProfile(nextUniversal);
    if (Array.isArray(nextCustom)) setCustomProfiles(nextCustom);
  }

  return {
    universalProfile,
    customProfiles,
    orgOptInEnabled,
    optInOrgProfile,
    remoteOverridesStatus,
    remoteOverridesError,
    retryRemoteOverrides,
    storageWarning,
    reportStorageResult,
    activeProfileId,
    overridesOn,
    setOverridesOn,
    allProfiles,
    activeProfile,
    createProfile,
    duplicateProfile,
    saveProfile,
    deleteProfile,
    toggleOrgOptIn,
    selectProfile,
    applyProfileUpdate,
    pruneVocabSlug,
    importProfiles,
  };
}
